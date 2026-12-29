import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCheck,
  Eye,
  EyeOff,
  FastForward,
  FileSearch,
  History,
  Lightbulb,
  Lock,
  MessageSquareShare,
  Phone,
  PhoneOff,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
  AlertTriangle,
} from 'lucide-react';
import { CHARACTERS } from '../data/characters';
import {
  CheckpointSnapshot,
  ChoiceOption,
  DialogueNode,
  EndingDef,
  Episode,
  EpisodeProgress,
  HistoryEntry,
  RelationshipStat,
} from '../engine/types';
import {
  appendUniqueFlags,
  applyRelationshipDeltas,
  buildHistoryEntry,
  createCheckpoint,
  collectCaseClues,
  rewindToCheckpoint,
  formatNowTime,
  getAvailableChoices,
  getNodeById,
  resolveNextNodeId,
} from '../engine/engine';
import { soundEngine } from '../engine/audio';
import { haptics } from '../engine/haptics';
import { playgama } from '../engine/playgama';
import { Avatar, GroupAvatar } from './Avatar';
import { ImageAttachmentCard, VoiceNoteCard } from './AttachmentCard';
import { StickerCard } from './StickerCard';
import { EndingCard } from './EndingCard';
import { OrderingPuzzle } from './OrderingPuzzle';
import { getVillageChapter, VILLAGE_CHAPTERS } from './LifeHero';

interface ChatViewProps {
  episode: Episode;
  progress: EpisodeProgress;
  globalFlags: string[];
  relationships: Record<string, Record<RelationshipStat, number>>;
  hintsUnlockedForNodes: string[];
  sfxEnabled: boolean;
  instantMode: boolean;
  paused?: boolean;
  hasNextEpisode: boolean;
  recommendations: Episode[];
  onUpdateProgress: (
    nextProgress: EpisodeProgress,
    nextGlobalFlags?: string[],
    nextRelationships?: Record<string, Record<RelationshipStat, number>>,
    newAchievement?: string | null,
    hintUnlockedKey?: string
  ) => void;
  onToggleSfx: () => void;
  onToggleInstant: () => void;
  onBack: () => void;
  onNextEpisode: () => void;
  onOpenEpisode: (ep: Episode) => void;
  onReplayEpisode: () => void;
  onEpisodeFinished: (episode: Episode, ending: EndingDef) => void;
}

export const ChatView: React.FC<ChatViewProps> = ({
  episode,
  progress,
  globalFlags,
  relationships,
  hintsUnlockedForNodes,
  sfxEnabled,
  instantMode,
  paused = false,
  hasNextEpisode,
  recommendations,
  onUpdateProgress,
  onToggleSfx,
  onToggleInstant,
  onBack,
  onNextEpisode,
  onOpenEpisode,
  onReplayEpisode,
  onEpisodeFinished,
}) => {
  const [typingSpeaker, setTypingSpeaker] = useState<string | null>(null);
  const [showChoices, setShowChoices] = useState(false);
  const [pendingEnding, setPendingEnding] = useState<EndingDef | null>(null);
  const [newlyUnlockedAch, setNewlyUnlockedAch] = useState<string | null>(null);
  const [relToast, setRelToast] = useState<string | null>(null);
  const [showCheckpoints, setShowCheckpoints] = useState(false);
  const [showCaseFile, setShowCaseFile] = useState(false);
  const [showPuzzle, setShowPuzzle] = useState(false);
  const [readingHistory, setReadingHistory] = useState(false);
  const followLatestRef = useRef(true);
  const [hintBusy, setHintBusy] = useState(false);
  const choiceLockRef = useRef(false);
  const hintBusyRef = useRef(false);
  const caseClues = useMemo(() => collectCaseClues(progress.history), [progress.history]);
  const [hintFeedback, setHintFeedback] = useState<string | null>(null);

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const timerRef = useRef<number | null>(null);
  const mountedRef = useRef(true);
  const finishedReportedRef = useRef<string | null>(null);

  // Refs to always access latest state inside timeouts
  const stateRef = useRef({
    progress,
    globalFlags,
    relationships,
    instantMode,
  });
  stateRef.current = { progress, globalFlags, relationships, instantMode };

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  // Reset local transient UI when switching episode
  useEffect(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setTypingSpeaker(null);
    setShowChoices(false);
    setHintFeedback(null);
    setShowCheckpoints(false);
    setShowCaseFile(false);
    setShowPuzzle(false);
    followLatestRef.current = true;
    setReadingHistory(false);
    setNewlyUnlockedAch(null);
    finishedReportedRef.current = null;

    if (progress.isFinished && progress.lastEndingId) {
      const ed = episode.endings.find((e) => e.id === progress.lastEndingId) ?? episode.endings[0];
      setPendingEnding(ed);
    } else {
      setPendingEnding(null);
    }
  }, [episode.id]);

  // Keep local ending screen synced if parent replays or resets
  useEffect(() => {
    if (!progress.isFinished && pendingEnding) {
      setPendingEnding(null);
      finishedReportedRef.current = null;
    } else if (progress.isFinished && progress.lastEndingId && !pendingEnding) {
      const ed = episode.endings.find((e) => e.id === progress.lastEndingId);
      if (ed) setPendingEnding(ed);
    }
  }, [progress.isFinished, progress.lastEndingId, episode.endings, pendingEnding]);

  const currentNode: DialogueNode | undefined = useMemo(
    () => getNodeById(episode, progress.currentNodeId),
    [episode, progress.currentNodeId]
  );

  const availableChoices: ChoiceOption[] = useMemo(() => {
    if (!currentNode) return [];
    return getAvailableChoices(currentNode, progress.flags, globalFlags, relationships);
  }, [currentNode, progress.flags, globalFlags, relationships]);

  const showToast = (msg: string) => {
    setRelToast(msg);
    window.setTimeout(() => {
      if (mountedRef.current) {
        setRelToast((prev) => (prev === msg ? null : prev));
      }
    }, 2400);
  };

  // Auto-scroll smoothly when messages or typing state changes
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    window.requestAnimationFrame(() => {
      if (followLatestRef.current) el.scrollTo({ top: el.scrollHeight, behavior: 'auto' });
    });
  }, [progress.history.length, typingSpeaker, showChoices, instantMode]);

  useEffect(() => { choiceLockRef.current = false; setShowPuzzle(false); }, [episode.id, progress.currentNodeId]);

  const cancelTimer = () => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = null;
  };

  // Core message stepper
  useEffect(() => {
    if (paused || showCaseFile || showCheckpoints) { setTypingSpeaker(null); return; }
    if (progress.isFinished || !currentNode) {
      setTypingSpeaker(null);
      return;
    }

    const alreadyShown =
      progress.history.length > 0 &&
      progress.history[progress.history.length - 1].nodeId === currentNode.id;

    // If current node is already in history, check if it awaits choices or ending
    if (alreadyShown) {
      if (currentNode.endingId) {
        const ending = episode.endings.find((e) => e.id === currentNode.endingId);
        if (ending && finishedReportedRef.current !== `${episode.id}:${ending.id}`) {
          const delay = stateRef.current.instantMode ? 220 : 950;
          timerRef.current = window.setTimeout(() => {
            if (!mountedRef.current) return;
            finishedReportedRef.current = `${episode.id}:${ending.id}`;
            const unlockedEndingIds = Array.from(
              new Set([...stateRef.current.progress.unlockedEndingIds, ending.id])
            );
            const updated: EpisodeProgress = {
              ...stateRef.current.progress,
              unlockedEndingIds,
              completedCount: stateRef.current.progress.completedCount + 1,
              isFinished: true,
              lastEndingId: ending.id,
              lastPlayedAt: Date.now(),
            };
            soundEngine.play('ending');
            haptics.trigger('ending');
            setNewlyUnlockedAch(currentNode.unlockAchievement ?? ending.achievementId ?? null);
            onUpdateProgress(
              updated,
              stateRef.current.globalFlags,
              stateRef.current.relationships,
              currentNode.unlockAchievement ?? ending.achievementId ?? null
            );
            setPendingEnding(ending);
            onEpisodeFinished(episode, ending);
          }, delay);
        }
        return cancelTimer;
      }

      if (availableChoices.length > 0) {
        setTypingSpeaker(null);
        setShowChoices(true);
        return;
      }

      // Otherwise auto-advance to next node
      const nextId = resolveNextNodeId(
        currentNode,
        progress.flags,
        globalFlags,
        relationships
      );
      if (nextId) {
        const delay = instantMode ? 120 : 420;
        timerRef.current = window.setTimeout(() => {
          if (!mountedRef.current) return;
          onUpdateProgress({
            ...stateRef.current.progress,
            currentNodeId: nextId,
            lastPlayedAt: Date.now(),
          });
        }, delay);
      }
      return cancelTimer;
    }

    // Current node needs to be displayed (with brief typing indicator for NPC messages)
    setShowChoices(false);
    const isNpc = currentNode.speaker !== 'player' && currentNode.speaker !== 'system';
    const rawDelay = currentNode.typingDelayMs ?? 520;
    const delay = instantMode
      ? 60
      : currentNode.speaker === 'system'
      ? 140
      : currentNode.speaker === 'player'
      ? 180
      : Math.min(950, Math.max(260, rawDelay));

    if (isNpc && !instantMode) {
      setTypingSpeaker(currentNode.speaker);
      soundEngine.play('typing');
    } else {
      setTypingSpeaker(null);
    }

    timerRef.current = window.setTimeout(() => {
      if (!mountedRef.current) return;
      const curProg = stateRef.current.progress;
      const nextFlags = appendUniqueFlags(curProg.flags, currentNode.setFlags);
      const nextGlobal = appendUniqueFlags(
        stateRef.current.globalFlags,
        currentNode.setGlobalFlags
      );
      const { next: nextRels, feedback } = applyRelationshipDeltas(
        stateRef.current.relationships,
        currentNode.relationships
      );

      // Attach reaction emoji to previous bubble if specified
      let updatedHistory = [...curProg.history];
      if (currentNode.reaction && updatedHistory.length > 0) {
        const lastIdx = updatedHistory.length - 1;
        updatedHistory[lastIdx] = {
          ...updatedHistory[lastIdx],
          reaction: currentNode.reaction,
        };
      }

      const entry = buildHistoryEntry(
        currentNode,
        currentNode.speaker === 'player'
      );
      updatedHistory.push(entry);

      // Create checkpoint if labeled
      let nextCheckpoints = curProg.checkpoints;
      const cp = createCheckpoint(currentNode, updatedHistory.length, nextFlags, nextRels);
      if (cp && !curProg.checkpoints.some((c) => c.nodeId === cp.nodeId)) {
        nextCheckpoints = [...curProg.checkpoints, cp];
      }

      // Play sound effect
      if (currentNode.sfx) {
        soundEngine.play(currentNode.sfx);
      } else if (currentNode.speaker === 'player') {
        soundEngine.play('outgoing');
      } else if (currentNode.speaker !== 'system') {
        soundEngine.play('incoming');
        haptics.trigger('incoming');
      }

      if (feedback.length > 0) {
        const top = feedback[0];
        const ch = CHARACTERS[top.characterId]?.name ?? top.characterId;
        const verb =
          top.delta > 0
            ? top.stat === 'suspicion'
              ? 'grew suspicious'
              : top.stat === 'romance'
              ? 'felt a spark'
              : top.stat === 'respect'
              ? 'respects that'
              : 'trusts you more'
            : 'looked uneasy';
        showToast(`${ch} ${verb}`);
      }

      setTypingSpeaker(null);
      onUpdateProgress(
        {
          ...curProg,
          history: updatedHistory,
          flags: nextFlags,
          checkpoints: nextCheckpoints,
          lastPlayedAt: Date.now(),
        },
        nextGlobal,
        nextRels,
        currentNode.unlockAchievement ?? null
      );
    }, delay);

    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [
    episode.id,
    currentNode?.id,
    progress.history.length,
    progress.isFinished,
    instantMode,
    showCaseFile,
    showCheckpoints,
    paused,
  ]);

  const handleSelectChoice = (choice: ChoiceOption) => {
    if (paused || choiceLockRef.current || !showChoices || showCaseFile || showCheckpoints || pendingEnding) return;
    choiceLockRef.current = true;
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    soundEngine.play(choice.sfx ?? 'outgoing');
    haptics.trigger('choice');
    setShowChoices(false);
    setHintFeedback(null);

    const nextFlags = appendUniqueFlags(progress.flags, choice.setFlags);
    const nextGlobal = appendUniqueFlags(globalFlags, choice.setGlobalFlags);
    const { next: nextRels, feedback } = applyRelationshipDeltas(
      relationships,
      choice.relationships
    );

    const playerEntry: HistoryEntry = {
      nodeId: `${currentNode?.id ?? 'p'}_reply_${choice.id}`,
      speaker: 'player',
      text: choice.text,
      type: 'text',
      timestamp: formatNowTime(),
      isPlayer: true,
      choiceId: choice.id,
    };

    const nextHistory = [...progress.history, playerEntry];
    if (choice.reactionEmoji && progress.history.length > 0) {
      nextHistory[progress.history.length - 1] = {
        ...nextHistory[progress.history.length - 1],
        reaction: choice.reactionEmoji,
      };
    }

    if (feedback.length > 0) {
      const top = feedback[0];
      const ch = CHARACTERS[top.characterId]?.name ?? top.characterId;
      const phrase =
        top.delta > 0
          ? top.stat === 'suspicion'
            ? 'grew suspicious'
            : top.stat === 'romance'
            ? 'felt a spark'
            : top.stat === 'respect'
            ? 'respects that'
            : 'warmed up'
          : top.stat === 'trust'
          ? 'won’t forget that'
          : 'looks doubtful';
      showToast(`${ch} ${phrase}`);
    }

    onUpdateProgress(
      {
        ...progress,
        currentNodeId: choice.next,
        history: nextHistory,
        flags: nextFlags,
        lastPlayedAt: Date.now(),
      },
      nextGlobal,
      nextRels
    );
  };

  // Keyboard shortcuts: 1-4 to pick reply option quickly
  useEffect(() => {
    if (paused || !showChoices || availableChoices.length === 0 || pendingEnding || showCaseFile || showCheckpoints) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || e.altKey || e.ctrlKey || e.metaKey || e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const idx = parseInt(e.key, 10) - 1;
      if (idx >= 0 && idx < availableChoices.length) {
        handleSelectChoice(availableChoices[idx]);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showChoices, availableChoices, pendingEnding, showCaseFile, showCheckpoints, paused]);

  const handleRequestHint = async () => {
    if (!currentNode?.hintText || hintBusyRef.current) return;
    const hintKey = `${episode.id}:${currentNode.id}`;
    const hint = currentNode.hintText;
    if (hintsUnlockedForNodes.includes(hintKey)) {
      setHintFeedback(hint);
      return;
    }
    hintBusyRef.current = true;
    setHintBusy(true);
    try {
      const result = playgama.canShowRewarded() ? await playgama.showRewardedAd() : 'rewarded';
      const latest = stateRef.current;
      if (!mountedRef.current || latest.progress.currentNodeId !== currentNode.id || latest.progress.isFinished) return;
      if (result === 'rewarded') {
        onUpdateProgress(latest.progress, undefined, undefined, null, hintKey);
        setHintFeedback(hint);
      } else {
        setHintFeedback('Optional hint unavailable right now — trust your instincts.');
      }
    } finally {
      hintBusyRef.current = false;
      if (mountedRef.current) setHintBusy(false);
    }
  };

  const handleSkipCurrentTyping = () => {
    if (paused || !typingSpeaker || !currentNode || timerRef.current === null) return;
    window.clearTimeout(timerRef.current);
    timerRef.current = null;
    const curProg = stateRef.current.progress;
    const nextFlags = appendUniqueFlags(curProg.flags, currentNode.setFlags);
    const nextGlobal = appendUniqueFlags(stateRef.current.globalFlags, currentNode.setGlobalFlags);
    const { next: nextRels } = applyRelationshipDeltas(
      stateRef.current.relationships,
      currentNode.relationships
    );
    const updatedHistory = [...curProg.history];
    if (currentNode.reaction && updatedHistory.length) {
      const index = updatedHistory.length - 1;
      updatedHistory[index] = { ...updatedHistory[index], reaction: currentNode.reaction };
    }
    updatedHistory.push(buildHistoryEntry(currentNode, false));
    let nextCheckpoints = curProg.checkpoints;
    const cp = createCheckpoint(currentNode, updatedHistory.length, nextFlags, nextRels);
    if (cp && !curProg.checkpoints.some((c) => c.nodeId === cp.nodeId)) {
      nextCheckpoints = [...curProg.checkpoints, cp];
    }
    setTypingSpeaker(null);
    soundEngine.play('incoming');
    onUpdateProgress(
      {
        ...curProg,
        history: updatedHistory,
        flags: nextFlags,
        checkpoints: nextCheckpoints,
        lastPlayedAt: Date.now(),
      },
      nextGlobal,
      nextRels,
      currentNode.unlockAchievement ?? null
    );
  };

  const handleJumpCheckpoint = (cp: CheckpointSnapshot) => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setShowCheckpoints(false);
    setPendingEnding(null);
    setShowChoices(false);
    finishedReportedRef.current = null;
    setShowCaseFile(false);
    setShowPuzzle(false);
    followLatestRef.current = true;
    setReadingHistory(false);
    choiceLockRef.current = false;
    onUpdateProgress(rewindToCheckpoint(progress, cp), globalFlags, cp.relationships);
  };

  const primaryChar = CHARACTERS[episode.primaryCharacter] ?? CHARACTERS.unknown;
  const typingChar = typingSpeaker ? CHARACTERS[typingSpeaker] : null;
  const isVillage=episode.id==='ep57_village_roots';
  const villageChapter=isVillage?getVillageChapter(progress):1;
  const playerName=progress.flags.includes('v_mia')?'Mia':progress.flags.includes('v_leo')?'Leo':progress.flags.includes('v_asha')?'Asha':progress.flags.includes('v_arjun')?'Arjun':null;
  const isHintUnlocked =
    currentNode?.hintText &&
    hintsUnlockedForNodes.includes(`${episode.id}:${currentNode.id}`);

  if (pendingEnding) {
    return (
      <div className="flex flex-col h-full bg-[var(--bg-canvas)]">
        <header className="safe-top shrink-0 h-14 px-3 sm:px-5 bg-[var(--bg-surface)] border-b border-[var(--border-hairline)] flex items-center justify-between gap-3">
          <div className="life-chat-title flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={onBack}
              className="w-10 h-10 -ml-1 rounded-full flex items-center justify-center text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)] lg:hidden"
              aria-label="Back to inbox"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <div className="text-sm font-semibold text-[var(--text-primary)] truncate">
                {episode.title}
              </div>
              <div className="text-[11px] text-[var(--text-muted)]">Episode complete</div>
            </div>
          </div>
          <button
            type="button"
            onClick={onReplayEpisode}
            className="min-h-[38px] px-3 rounded-lg text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)] flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Replay</span>
          </button>
        </header>
        <div className="flex-1 min-h-0">
          <EndingCard
            episode={episode}
            ending={pendingEnding}
            unlockedEndingIds={progress.unlockedEndingIds}
            checkpoints={progress.checkpoints}
            recommendations={recommendations}
            newlyUnlockedAchievementId={newlyUnlockedAch}
            hasNextEpisode={hasNextEpisode}
            onReplay={onReplayEpisode}
            onNextEpisode={onNextEpisode}
            onOpenEpisode={onOpenEpisode}
            onJumpCheckpoint={handleJumpCheckpoint}
            onBackToInbox={onBack}
          />
        </div>
      </div>
    );
  }

  return (
    <div className={`life-chat flex flex-col h-full bg-[var(--chat-bg)] ${isVillage?'life-village-chat':''}`} data-chapter={isVillage?villageChapter:undefined}>
      {/* Compact Messaging Header */}
      <header className="life-chat-header safe-top shrink-0 px-3 sm:px-5 bg-[var(--bg-surface)] border-b border-[var(--border-hairline)] flex items-center justify-between gap-2 z-20">
        <div className="life-chat-title flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="w-10 h-10 -ml-1 rounded-full flex items-center justify-center text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)] lg:hidden shrink-0"
            aria-label="Back to inbox"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          {episode.isGroup ? (
            <GroupAvatar participants={episode.participants} size="sm" />
          ) : (
            <Avatar characterId={episode.primaryCharacter} size="sm" />
          )}
          <div className="min-w-0">
            <h2
              className="text-sm sm:text-[15px] font-semibold text-[var(--text-primary)] truncate leading-tight"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {episode.title}
            </h2>
            <p className="text-[11px] text-[var(--text-muted)] truncate leading-tight">
              {typingChar
                ? `${typingChar.name} is typing...`
                : episode.isGroup
                ? `${episode.participants.length} people`
                : primaryChar.name}
            </p>
          </div>
        </div>

        <div className="life-chat-controls flex items-center gap-0.5 shrink-0">
          {progress.checkpoints.length > 0 && (
            <button
              type="button"
              onClick={() => { setShowCheckpoints((v) => !v); setShowCaseFile(false); }}
              className="w-10 h-10 rounded-full flex items-center justify-center text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)] transition-colors"
              title="Jump to checkpoint"
              aria-label="Jump to checkpoint"
            >
              <History className="w-[18px] h-[18px]" />
            </button>
          )}
          <button
            type="button"
            onClick={onToggleInstant}
            className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
              instantMode
                ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)]'
            }`}
            title={instantMode ? 'Instant mode on' : 'Turn on instant mode'}
            aria-label="Toggle instant message mode"
          >
            <FastForward className="w-[18px] h-[18px]" />
          </button>
          <button
            type="button"
            onClick={onToggleSfx}
            className="w-10 h-10 rounded-full flex items-center justify-center text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] transition-colors"
            title={sfxEnabled ? 'Mute sound effects' : 'Enable sound effects'}
            aria-label="Toggle sound effects"
          >
            {sfxEnabled ? <Volume2 className="w-[18px] h-[18px]" /> : <VolumeX className="w-[18px] h-[18px]" />}
          </button>
          <button
            type="button"
            onClick={onReplayEpisode}
            className="w-10 h-10 rounded-full flex items-center justify-center text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] transition-colors"
            title="Restart episode"
            aria-label="Restart episode"
          >
            <RotateCcw className="w-[17px] h-[17px]" />
          </button>
        </div>
      </header>

      {isVillage&&<div className="life-chapter-bar" aria-label={`Chapter ${villageChapter} of 4: ${VILLAGE_CHAPTERS[villageChapter-1]}`}><div><span>{playerName??'Your life'} · Age {[11,13,15,16][villageChapter-1]}</span><strong>{VILLAGE_CHAPTERS[villageChapter-1]}</strong></div><div className="life-chapter-dots" aria-hidden="true">{VILLAGE_CHAPTERS.map((_,i)=><i key={i} className={i<villageChapter?'active':''}/>)}</div></div>}
      {!isVillage&&<div className="cc-thread-tools">
        <div className="min-w-0 truncate text-xs text-[var(--text-secondary)]">
          <span className="font-semibold text-[var(--text-primary)]">{progress.history.filter((entry) => entry.choiceId).length} replies</span> · {progress.unlockedEndingIds.length}/{episode.endings.length} endings
        </div>
        <button type="button" onClick={() => { setShowCaseFile((value) => !value); setShowCheckpoints(false); }} aria-expanded={showCaseFile} className="cc-case-button">
          <FileSearch className="w-4 h-4" /> Case file <span className="cc-count">{caseClues.length}</span>
        </button>
      </div>}

      {showCaseFile && (
        <section className="cc-case-file animate-screen-fade" aria-label="Case file">
          <div className="flex items-center justify-between gap-2">
            <div><h3 className="text-base font-bold text-[var(--text-primary)]">Case file</h3><p className="text-xs text-[var(--text-secondary)]">Clues from this conversation only.</p></div>
            <button type="button" className="w-11 h-11 flex items-center justify-center rounded-xl bg-[var(--bg-surface-muted)]" aria-label="Close case file" onClick={() => setShowCaseFile(false)}><X className="w-5 h-5" /></button>
          </div>
          {caseClues.length === 0 ? <p className="text-sm text-[var(--text-secondary)] py-3">No attachments yet. Photos, evidence and voice transcripts will appear here as the story unfolds.</p> : (
            <div className="grid gap-2">
              {caseClues.map(clue => <article key={clue.id} className="cc-clue">
                <div className="flex items-center gap-2 text-xs text-[var(--teal)] font-semibold"><FileSearch className="w-4 h-4" /> {clue.type.toUpperCase()} <span className="ml-auto text-[var(--text-muted)] font-mono">{clue.timestamp}</span></div>
                <h4 className="font-bold text-sm mt-1">{clue.title}</h4>
                <p className="text-sm leading-relaxed text-[var(--text-secondary)] mt-1">{clue.detail}</p>
                <p className="text-xs text-[var(--text-muted)] mt-1">{CHARACTERS[clue.source]?.name ?? clue.source}</p>
              </article>)}
            </div>
          )}
        </section>
      )}

      {/* Checkpoint Quick Drawer */}
      {showCheckpoints && (
        <div className="bg-[var(--bg-surface)] border-b border-[var(--border-hairline)] px-4 py-3 z-10 animate-screen-fade">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-[var(--text-primary)]">
              Saved checkpoints
            </span>
            <button
              type="button"
              onClick={() => setShowCheckpoints(false)}
              className="w-7 h-7 rounded-full flex items-center justify-center text-[var(--text-muted)] hover:bg-[var(--bg-surface-muted)]"
              aria-label="Close checkpoints"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {progress.checkpoints.map((cp) => (
              <button
                key={cp.id}
                type="button"
                onClick={() => handleJumpCheckpoint(cp)}
                className="min-h-[36px] px-3 rounded-lg bg-[var(--bg-surface-muted)] hover:bg-[var(--accent-soft)] text-xs font-medium text-[var(--text-primary)] transition-colors"
              >
                {cp.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Subtle Relationship Toast */}
      {relToast && (
        <div className="pointer-events-none fixed top-16 left-1/2 -translate-x-1/2 z-30 animate-screen-fade">
          <div className="px-3.5 py-1.5 rounded-full bg-[var(--text-primary)] text-[var(--bg-surface)] text-xs font-medium shadow-md whitespace-nowrap">
            {relToast}
          </div>
        </div>
      )}

      {/* Message Stream */}
      <div
        ref={scrollRef}
        onScroll={(event) => { const el=event.currentTarget; const near=el.scrollHeight-el.scrollTop-el.clientHeight < 96; followLatestRef.current=near; setReadingHistory(!near); }}
        onClick={handleSkipCurrentTyping}
        role="log"
        aria-label="Conversation messages"
        aria-live="polite"
        className="flex-1 min-h-0 overflow-y-auto thin-scroll chat-wallpaper px-3 sm:px-6 py-4 space-y-2.5"
      >
        <div className="max-w-2xl mx-auto space-y-2.5 pb-4">
          <div className="text-center pb-2">
            <span className="text-[11px] text-[var(--text-muted)]">
              Episode {episode.number} · Fictional conversation
            </span>
          </div>

          {progress.history.map((entry, idx) => {
            if (entry.type === 'channel_switch') {
              return (
                <div key={`${entry.nodeId}_${idx}`} className="py-2 flex items-center gap-3">
                  <div className="h-px flex-1 bg-[var(--border-hairline)]" />
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--bg-surface)] text-[11px] font-semibold text-[var(--accent)] border border-[var(--border-hairline)] shadow-xs">
                    <MessageSquareShare className="w-3 h-3" />
                    <span>{entry.channelLabel ?? entry.text}</span>
                  </span>
                  <div className="h-px flex-1 bg-[var(--border-hairline)]" />
                </div>
              );
            }

            if (entry.type === 'call' && entry.call) {
              const caller = CHARACTERS[entry.call.callerId] ?? CHARACTERS.unknown;
              const isIncoming = entry.call.status === 'incoming';
              const isMissed = entry.call.status === 'missed';
              return (
                <div key={`${entry.nodeId}_${idx}`} className="py-1.5 flex justify-center animate-msg-in">
                  <div
                    className={`w-full max-w-sm rounded-2xl p-3.5 border flex items-center gap-3 shadow-sm ${
                      isIncoming
                        ? 'bg-[var(--bg-surface)] border-[var(--teal)]/40'
                        : isMissed
                        ? 'bg-[var(--bg-surface)] border-red-400/40'
                        : 'bg-[var(--bg-surface)] border-[var(--border-hairline)]'
                    }`}
                  >
                    <Avatar
                      characterId={entry.call.callerId}
                      size="md"
                      expression={isMissed ? 'worried' : 'neutral'}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-semibold text-[var(--text-primary)] truncate">
                        {caller.name} · {entry.call.label}
                      </div>
                      <div className="text-[11px] text-[var(--text-secondary)] leading-snug mt-0.5">
                        {entry.call.note ?? entry.text}
                      </div>
                    </div>
                    <div
                      className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${
                        isIncoming
                          ? 'bg-[var(--teal)] text-white'
                          : isMissed
                          ? 'bg-red-500/15 text-red-600 dark:text-red-400'
                          : 'bg-[var(--bg-surface-muted)] text-[var(--text-muted)]'
                      }`}
                    >
                      {isMissed ? <PhoneOff className="w-4 h-4" /> : <Phone className="w-4 h-4" />}
                    </div>
                  </div>
                </div>
              );
            }

            if (entry.type === 'evidence' && entry.evidence) {
              const isContra = Boolean(entry.evidence.isContradiction);
              return (
                <div key={`${entry.nodeId}_${idx}`} className="py-1.5 flex justify-center animate-msg-in">
                  <div
                    className={`w-full max-w-md rounded-2xl p-3.5 border shadow-xs ${
                      isContra
                        ? 'bg-amber-500/10 border-amber-500/40'
                        : 'bg-[var(--bg-surface)] border-[var(--teal)]/35'
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      <div
                        className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                          isContra
                            ? 'bg-amber-500/20 text-amber-700 dark:text-amber-300'
                            : 'bg-[var(--teal-soft)] text-[var(--teal)]'
                        }`}
                      >
                        {isContra ? (
                          <AlertTriangle className="w-4 h-4" />
                        ) : (
                          <FileSearch className="w-4 h-4" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-[var(--text-primary)]">
                            {entry.evidence.title}
                          </span>
                          {entry.evidence.source && (
                            <span className="text-[10px] font-mono text-[var(--text-muted)] shrink-0">
                              {entry.evidence.source}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[var(--text-secondary)] leading-relaxed mt-1">
                          {entry.evidence.detail}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              );
            }

            if (isVillage && entry.speaker==='system' && entry.text.startsWith('Chapter ')) {
              return <div key={`${entry.nodeId}_${idx}`} className="life-chapter-scene"><img src="./village/village-hero.webp" alt="" loading="lazy"/><div><span>Life story</span><h2>{entry.text.replace(/Chapter \d · /,'')}</h2></div></div>;
            }
            if (entry.type === 'system' || entry.speaker === 'system') {
              return (
                <div key={`${entry.nodeId}_${idx}`} className="py-1.5 text-center">
                  <span className="inline-block px-3 py-1 rounded-full bg-[var(--bg-surface)]/80 text-[11px] font-medium text-[var(--text-muted)] border border-[var(--border-hairline)]">
                    {entry.text}
                  </span>
                </div>
              );
            }

            const prev = progress.history[idx - 1];
            const isSameSpeaker =
              prev && prev.speaker === entry.speaker && prev.type !== 'system';
            const isPlayer = entry.isPlayer || entry.speaker === 'player';
            const char = CHARACTERS[entry.speaker] ?? CHARACTERS.unknown;

            return (
              <div
                key={`${entry.nodeId}_${idx}`}
                className={`flex items-end gap-2 ${isPlayer ? 'justify-end' : 'justify-start'} ${
                  isSameSpeaker ? 'mt-0.5' : 'mt-2.5'
                }`}
              >
                {!isPlayer && (
                  <div className="w-8 shrink-0">
                    {!isSameSpeaker && (
                      <Avatar
                        characterId={entry.speaker}
                        size="xs"
                        expression={entry.expression}
                        showExpressionBadge={Boolean(
                          entry.expression && entry.expression !== 'neutral'
                        )}
                      />
                    )}
                  </div>
                )}

                <div
                  className={`relative max-w-[82%] sm:max-w-[74%] ${
                    isPlayer ? 'animate-msg-out items-end' : 'animate-msg-in items-start'
                  } flex flex-col`}
                >
                  {!isPlayer && !isSameSpeaker && (
                    <div className="flex items-center gap-2 mb-1 ml-1">
                      <span
                        className="text-[11px] font-semibold"
                        style={{ color: char.accentColor }}
                      >
                        {char.name}
                      </span>
                      {entry.memoryTag && (
                        <span className="text-[10px] text-[var(--text-muted)]">
                          · {entry.memoryTag}
                        </span>
                      )}
                    </div>
                  )}

                  <div
                    className={`life-bubble relative rounded-2xl px-3.5 py-2.5 shadow-[0_1px_1px_rgba(0,0,0,0.04)] ${
                      isPlayer
                        ? 'bg-[var(--bg-bubble-out)] text-[var(--text-bubble-out)] rounded-br-md'
                        : 'bg-[var(--bg-bubble-in)] text-[var(--text-bubble-in)] rounded-bl-md border border-[var(--border-hairline)]'
                    }`}
                  >
                    {entry.type === 'image' && entry.image ? (
                      <div className="space-y-1.5">
                        <ImageAttachmentCard image={entry.image} />
                        {entry.text && (
                          <p className="chat-msg-text pt-0.5">{entry.text}</p>
                        )}
                      </div>
                    ) : entry.type === 'voice' && entry.voice ? (
                      <VoiceNoteCard voice={entry.voice} isPlayer={isPlayer} />
                    ) : entry.type === 'sticker' && entry.sticker ? (
                      <StickerCard sticker={entry.sticker} />
                    ) : (
                      <p className="chat-msg-text whitespace-pre-wrap break-words">
                        {entry.text}
                      </p>
                    )}

                    <div
                      className={`mt-1 flex items-center justify-end gap-1 text-[10px] font-mono tabular-nums ${
                        isPlayer ? 'text-white/75' : 'text-[var(--text-muted)]'
                      }`}
                    >
                      <span>{entry.timestamp}</span>
                      {isPlayer && (
                        idx === progress.history.length - 1 && typingSpeaker === null ? (
                          <CheckCheck className="w-3 h-3" />
                        ) : (
                          <Check className="w-3 h-3" />
                        )
                      )}
                    </div>

                    {entry.reaction && (
                      <span
                        className={`absolute -bottom-2.5 ${
                          isPlayer ? 'left-2' : 'right-2'
                        } px-1.5 py-0.5 rounded-full bg-[var(--bg-surface)] border border-[var(--border-hairline)] shadow-sm text-xs leading-none animate-reaction-pop`}
                      >
                        {entry.reaction}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}

          {/* Typing Indicator */}
          {typingChar && (
            <div className="flex items-end gap-2 pt-1 animate-msg-in">
              <Avatar characterId={typingChar.id} size="xs" />
              <div className="rounded-2xl rounded-bl-md px-4 py-3 bg-[var(--bg-bubble-in)] border border-[var(--border-hairline)] flex items-center gap-1">
                <span
                  className="w-1.5 h-1.5 rounded-full bg-[var(--text-muted)] animate-typing-dot"
                  style={{ animationDelay: '0ms' }}
                />
                <span
                  className="w-1.5 h-1.5 rounded-full bg-[var(--text-muted)] animate-typing-dot"
                  style={{ animationDelay: '160ms' }}
                />
                <span
                  className="w-1.5 h-1.5 rounded-full bg-[var(--text-muted)] animate-typing-dot"
                  style={{ animationDelay: '320ms' }}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {readingHistory && <button type="button" className="cc-latest" onClick={() => { followLatestRef.current = true; setReadingHistory(false); const el=scrollRef.current; if(el) el.scrollTop=el.scrollHeight; }}>↓ Latest messages</button>}
      {/* Bottom Reply Choice Drawer */}
      <footer className="cc-replies safe-bottom shrink-0 bg-[var(--bg-surface)] border-t border-[var(--border-hairline)] px-3 sm:px-6 py-3 z-20">
        <div className="max-w-2xl mx-auto">
          {paused ? <div role="status" className="min-h-[44px] flex items-center justify-center text-sm text-[var(--text-secondary)]">Conversation paused</div> : showChoices && availableChoices.length > 0 ? (
            <div className="space-y-2 animate-screen-fade">
              <div className="flex items-center justify-between gap-2 px-1">
                <span className="text-[11px] font-medium text-[var(--text-muted)]">
                  {isVillage?'What will you do?':'Choose your reply'}
                </span>
                {currentNode?.hintText && (
                  <button
                    type="button"
                    onClick={handleRequestHint}
                    disabled={hintBusy}
                    className="flex items-center gap-1 text-[11px] font-medium text-[var(--accent)] hover:opacity-80 transition-opacity"
                  >
                    <Lightbulb className="w-3.5 h-3.5" />
                    <span>{hintBusy ? 'Loading…' : isHintUnlocked ? 'Show hint again' : playgama.canShowRewarded() ? 'Watch ad for hint' : 'Show hint'}</span>
                  </button>
                )}
              </div>

              {currentNode?.orderingPuzzle && <div className="space-y-2">
                <button type="button" className="cc-puzzle-toggle" aria-expanded={showPuzzle} onClick={() => setShowPuzzle(v=>!v)}>{showPuzzle ? 'Hide puzzle' : progress.flags.includes(currentNode.orderingPuzzle.solvedFlag) ? 'Review completed puzzle' : 'Open investigation puzzle'}</button>
                {showPuzzle && <OrderingPuzzle key={currentNode.id} puzzle={currentNode.orderingPuzzle} solved={progress.flags.includes(currentNode.orderingPuzzle.solvedFlag)} onSolve={() => { if (paused || showCaseFile || showCheckpoints) return; const latest=stateRef.current.progress; if(latest.currentNodeId!==currentNode.id || !currentNode.orderingPuzzle) return; soundEngine.play('achievement'); onUpdateProgress({...latest,flags:appendUniqueFlags(latest.flags,[currentNode.orderingPuzzle.solvedFlag]),lastPlayedAt:Date.now()}); }} />}
              </div>}
              {hintFeedback && (
                <div className="px-3 py-2 rounded-xl bg-[var(--accent-soft)] text-xs text-[var(--text-primary)]">
                  {hintFeedback}
                </div>
              )}

              <div className="grid grid-cols-1 gap-2">
                {availableChoices.map((choice, idx) => {
                  const KindIcon =
                    choice.kind === 'call_answer'
                      ? Phone
                      : choice.kind === 'call_decline'
                      ? PhoneOff
                      : choice.kind === 'dm'
                      ? Lock
                      : choice.kind === 'hide'
                      ? EyeOff
                      : choice.kind === 'reveal'
                      ? Eye
                      : choice.kind === 'evidence'
                      ? FileSearch
                      : choice.kind === 'contradiction'
                      ? AlertTriangle
                      : null;

                  return (
                    <button
                      key={choice.id}
                      type="button"
                      onClick={() => handleSelectChoice(choice)}
                      disabled={showCaseFile || showCheckpoints}
                      className="group cc-reply life-choice min-h-[48px] w-full text-left px-4 py-2.5 rounded-2xl bg-[var(--bg-surface-muted)] hover:bg-[var(--accent)] hover:text-white text-[var(--text-primary)] text-sm font-medium transition-all active:scale-[0.985] flex items-center gap-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                    >
                      <span className="w-6 h-6 rounded-md bg-black/5 dark:bg-white/10 group-hover:bg-white/20 text-[11px] font-mono tabular-nums flex items-center justify-center shrink-0 text-[var(--text-muted)] group-hover:text-white">
                        {KindIcon ? <KindIcon className="w-3.5 h-3.5" /> : idx + 1}
                      </span>
                      <span className="leading-snug flex-1">{choice.text}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="min-h-[44px] flex items-center justify-center text-xs text-[var(--text-muted)]">
              {typingChar ? <button type="button" className="min-h-[44px] px-3" onClick={handleSkipCurrentTyping}>Skip typing · {typingChar.name} is replying…</button> : 'Following conversation...'}
            </div>
          )}
        </div>
      </footer>
    </div>
  );
};
