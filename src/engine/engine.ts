import {
  CheckpointSnapshot,
  ChoiceOption,
  Condition,
  DialogueNode,
  Episode,
  EpisodeProgress,
  HistoryEntry,
  RelationshipDelta,
  RelationshipStat,
  SaveData,
} from './types';

export function evaluateCondition(
  cond: Condition | undefined,
  episodeFlags: string[],
  globalFlags: string[],
  relationships: Record<string, Record<RelationshipStat, number>>
): boolean {
  if (!cond) return true;
  if (cond.flag && !episodeFlags.includes(cond.flag)) return false;
  if (cond.notFlag && episodeFlags.includes(cond.notFlag)) return false;
  if (cond.globalFlag && !globalFlags.includes(cond.globalFlag)) return false;
  if (cond.notGlobalFlag && globalFlags.includes(cond.notGlobalFlag)) return false;
  if (cond.minRel) {
    const val = relationships[cond.minRel.characterId]?.[cond.minRel.stat] ?? 50;
    if (val < cond.minRel.value) return false;
  }
  if (cond.maxRel) {
    const val = relationships[cond.maxRel.characterId]?.[cond.maxRel.stat] ?? 50;
    if (val > cond.maxRel.value) return false;
  }
  return true;
}

export function getNodeById(episode: Episode, nodeId: string): DialogueNode | undefined {
  return episode.nodes.find((n) => n.id === nodeId);
}

export function resolveNextNodeId(
  node: DialogueNode,
  episodeFlags: string[],
  globalFlags: string[],
  relationships: Record<string, Record<RelationshipStat, number>>
): string | undefined {
  if (node.conditionalNext) {
    for (const cn of node.conditionalNext) {
      if (evaluateCondition(cn.condition, episodeFlags, globalFlags, relationships)) {
        return cn.next;
      }
    }
  }
  return node.next;
}

export function getAvailableChoices(
  node: DialogueNode,
  episodeFlags: string[],
  globalFlags: string[],
  relationships: Record<string, Record<RelationshipStat, number>>
): ChoiceOption[] {
  if (!node.choices) return [];
  return node.choices.filter((c) =>
    evaluateCondition(c.condition, episodeFlags, globalFlags, relationships)
  );
}

export function applyRelationshipDeltas(
  current: Record<string, Record<RelationshipStat, number>>,
  deltas?: RelationshipDelta[]
): {
  next: Record<string, Record<RelationshipStat, number>>;
  feedback: Array<{ characterId: string; stat: RelationshipStat; delta: number; note?: string }>;
} {
  if (!deltas || deltas.length === 0) {
    return { next: current, feedback: [] };
  }
  const cloned: Record<string, Record<RelationshipStat, number>> = {};
  for (const [key, val] of Object.entries(current)) {
    cloned[key] = { ...val };
  }
  const feedback: Array<{ characterId: string; stat: RelationshipStat; delta: number; note?: string }> = [];
  for (const d of deltas) {
    if (!cloned[d.characterId]) {
      cloned[d.characterId] = {
        trust: 50,
        friendship: 50,
        respect: 50,
        suspicion: 15,
        romance: 20,
      };
    }
    const prev = cloned[d.characterId][d.stat] ?? 50;
    cloned[d.characterId][d.stat] = Math.max(0, Math.min(100, prev + d.delta));
    if (d.delta !== 0) {
      feedback.push({ characterId: d.characterId, stat: d.stat, delta: d.delta, note: d.note });
    }
  }
  return { next: cloned, feedback };
}

export function createInitialEpisodeProgress(episode: Episode): EpisodeProgress {
  return {
    episodeId: episode.id,
    currentNodeId: episode.startNodeId,
    history: [],
    flags: [],
    checkpoints: [],
    unlockedEndingIds: [],
    completedCount: 0,
    lastPlayedAt: Date.now(),
    isFinished: false,
  };
}

export function appendUniqueFlags(existing: string[], additions?: string[]): string[] {
  if (!additions || additions.length === 0) return existing;
  const set = new Set(existing);
  for (const f of additions) set.add(f);
  return Array.from(set);
}

export function buildHistoryEntry(node: DialogueNode, isPlayer = false, choiceId?: string): HistoryEntry {
  return {
    nodeId: node.id,
    speaker: node.speaker,
    text: node.text,
    type: node.type ?? 'text',
    timestamp: node.timestamp ?? formatNowTime(),
    expression: node.expression,
    reaction: node.reaction,
    image: node.image,
    voice: node.voice,
    call: node.call,
    evidence: node.evidence,
    sticker: node.sticker,
    channelLabel: node.channelLabel,
    isPlayer,
    choiceId,
    checkpointLabel: node.checkpointLabel,
    memoryTag: node.memoryTag,
  };
}

export function formatNowTime(): string {
  const d = new Date();
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
}

export function createCheckpoint(
  node: DialogueNode,
  historyLength: number,
  flags: string[],
  relationships: Record<string, Record<RelationshipStat, number>>
): CheckpointSnapshot | null {
  if (!node.checkpointLabel) return null;
  const relClone: Record<string, Record<RelationshipStat, number>> = {};
  for (const [k, v] of Object.entries(relationships)) {
    relClone[k] = { ...v };
  }
  return {
    id: `${node.id}_${Date.now()}`,
    label: node.checkpointLabel,
    nodeId: node.id,
    historyLength,
    flags: [...flags],
    relationships: relClone,
  };
}

export function rewindToCheckpoint(
  progress: EpisodeProgress,
  checkpoint: CheckpointSnapshot
): EpisodeProgress {
  // Snapshots in older saves used the index of the checkpoint message, while
  // storing its already-applied flags and relationships. Retain that message.
  const legacyOffset = progress.history[checkpoint.historyLength]?.nodeId === checkpoint.nodeId ? 1 : 0;
  const historyLength = Math.max(0, checkpoint.historyLength + legacyOffset);
  return {
    ...progress,
    currentNodeId: checkpoint.nodeId,
    history: progress.history.slice(0, historyLength),
    checkpoints: progress.checkpoints.filter((cp) => cp.historyLength <= checkpoint.historyLength),
    flags: [...checkpoint.flags],
    isFinished: false,
    lastEndingId: undefined,
    lastPlayedAt: Date.now(),
  };
}

export function getEpisodeStatusText(progress: EpisodeProgress | undefined, totalEndings: number): string {
  if (!progress || (progress.history.length === 0 && !progress.isFinished)) {
    return `${totalEndings} endings`;
  }
  if (progress.unlockedEndingIds.length > 0) {
    return `${progress.unlockedEndingIds.length}/${totalEndings} endings`;
  }
  return 'In progress';
}

export function getTotalUnlockedEndings(save: SaveData): number {
  return Object.values(save.episodes).reduce(
    (sum, ep) => sum + (ep.unlockedEndingIds?.length ?? 0),
    0
  );
}

export function getTotalCompletedEpisodes(save: SaveData): number {
  return Object.values(save.episodes).filter((ep) => ep.completedCount > 0).length;
}

export function getRecommendedEpisodes(
  episodes: Episode[],
  save: SaveData,
  currentEpisode?: Episode,
  limit = 3
): Episode[] {
  const completedIds = new Set(
    Object.values(save.episodes)
      .filter((p) => p.completedCount > 0)
      .map((p) => p.episodeId)
  );

  const favCategories: Record<string, number> = {};
  const favCharacters: Record<string, number> = {};

  for (const ep of episodes) {
    if (completedIds.has(ep.id)) {
      favCategories[ep.category] = (favCategories[ep.category] ?? 0) + 1;
      favCharacters[ep.primaryCharacter] = (favCharacters[ep.primaryCharacter] ?? 0) + 1;
    }
  }
  if (currentEpisode) {
    favCategories[currentEpisode.category] = (favCategories[currentEpisode.category] ?? 0) + 2;
    favCharacters[currentEpisode.primaryCharacter] =
      (favCharacters[currentEpisode.primaryCharacter] ?? 0) + 1.5;
  }

  const candidates = episodes.filter(
    (ep) => ep.id !== currentEpisode?.id && !completedIds.has(ep.id)
  );
  const pool = candidates.length >= limit ? candidates : episodes.filter((ep) => ep.id !== currentEpisode?.id);

  return pool
    .map((ep) => {
      let score = 0;
      if (favCategories[ep.category]) score += favCategories[ep.category] * 2;
      if (favCharacters[ep.primaryCharacter]) score += favCharacters[ep.primaryCharacter] * 1.5;
      if (currentEpisode && ep.isGroup === currentEpisode.isGroup) score += 0.5;
      // Prefer variety slightly when user has finished everything in current category
      if (!completedIds.has(ep.id)) score += 3;
      // Deterministic tiny tie-breaker
      score += 1 / (1 + ep.number) * 0.1;
      return { ep, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((item) => item.ep);
}


export interface CaseClue {
  id: string;
  title: string;
  detail: string;
  source: string;
  type: 'evidence' | 'image' | 'voice' | 'call';
  timestamp: string;
}

/** Only artifacts actually received on the current timeline belong in the case file. */
export function collectCaseClues(history: HistoryEntry[]): CaseClue[] {
  const clues = new Map<string, CaseClue>();
  for (const entry of history) {
    const base = { id: entry.nodeId, timestamp: entry.timestamp };
    if (entry.evidence) {
      clues.set(entry.nodeId, { ...base, type: 'evidence', title: entry.evidence.title, detail: entry.evidence.detail, source: entry.evidence.source ?? entry.speaker });
    } else if (entry.image) {
      clues.set(entry.nodeId, { ...base, type: 'image', title: 'Photo attachment', detail: entry.image.caption, source: entry.speaker });
    } else if (entry.voice) {
      clues.set(entry.nodeId, { ...base, type: 'voice', title: 'Voice note transcript', detail: entry.voice.transcript, source: entry.speaker });
    } else if (entry.call) {
      clues.set(entry.nodeId, { ...base, type: 'call', title: entry.call.label, detail: entry.call.note ?? entry.text, source: entry.speaker });
    }
  }
  return [...clues.values()];
}

/** Exact permutation match; no guessing reward or time pressure. */
export function isCorrectOrder(selection: string[], expected: string[]): boolean {
  return selection.length === expected.length && new Set(selection).size === selection.length && selection.every((id, index) => id === expected[index]);
}
