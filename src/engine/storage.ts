import { GameSettings, RelationshipStat, SaveData, EpisodeProgress, HistoryEntry, CheckpointSnapshot, ThemeId } from './types';
import { EPISODE_BY_ID } from '../data/episodes';
import { createInitialEpisodeProgress, buildHistoryEntry } from './engine';

export const STORAGE_KEY = 'inbox_chaos_save_v1';
const LEGACY_STORAGE_KEY = 'chat_chaos_save_v1';
const SAVE_VERSION = 3;

export const DEFAULT_SETTINGS: GameSettings = {
  theme: 'paper', sfxEnabled: true, musicEnabled: false, hapticsEnabled: true,
  instantMode: false, reducedMotion: false, textSize: 'md', highContrast: false,
};
const themes = new Set<ThemeId>(['paper','midnight','matcha','berry','slate']);
const stats: RelationshipStat[] = ['trust','friendship','respect','suspicion','romance'];
const record = (value: unknown): value is Record<string,unknown> => Boolean(value && typeof value === 'object' && !Array.isArray(value));
const strings = (value: unknown): string[] => Array.isArray(value) ? [...new Set(value.filter((v): v is string => typeof v === 'string' && v.length <= 256))].slice(0,10000) : [];
const count = (value: unknown, fallback = 0) => typeof value === 'number' && Number.isFinite(value) ? Math.max(0, Math.floor(value)) : fallback;

function cleanRelationships(value: unknown, initial: SaveData['relationships']): SaveData['relationships'] {
  const result: SaveData['relationships'] = {};
  for (const [character, original] of Object.entries(initial)) {
    const incoming: Record<string,unknown> = record(value) && record(value[character]) ? value[character] as Record<string,unknown> : {};
    const next = {...original};
    for (const stat of stats) {
      const n = incoming[stat];
      if (typeof n === 'number' && Number.isFinite(n)) next[stat] = Math.max(0,Math.min(100,n));
    }
    result[character] = next;
  }
  return result;
}

export function createDefaultSave(initialRelationships: SaveData['relationships']): SaveData {
  return {
    version: SAVE_VERSION, savedAt: 0, activeEpisodeId: null, episodes: {}, globalFlags: [],
    relationships: cleanRelationships({},initialRelationships), unlockedAchievements: [],
    unlockedThemes: ['paper','midnight'], unlockedBonusEpisodes: [], hintsUnlockedForNodes: [],
    settings: {...DEFAULT_SETTINGS}, dailyCompletedDates: [], totalChoicesMade: 0, episodesCompletedSinceAd: 0
  };
}

/** Validate imported and older saves against authored stories. Salvage valid progress, not malformed UI values. */
export function normalizeSave(input: unknown, initial: SaveData['relationships']): SaveData | null {
  if (!record(input)) return null;
  const fallback = createDefaultSave(initial);
  const settings = {...DEFAULT_SETTINGS};
  if (record(input.settings)) {
    for (const key of ['sfxEnabled','musicEnabled','hapticsEnabled','instantMode','reducedMotion','highContrast'] as const) {
      if (typeof input.settings[key] === 'boolean') settings[key] = input.settings[key] as boolean;
    }
    if (['sm','md','lg'].includes(String(input.settings.textSize))) settings.textSize = input.settings.textSize as GameSettings['textSize'];
    if (themes.has(input.settings.theme as ThemeId)) settings.theme = input.settings.theme as ThemeId;
  }
  const relationships = cleanRelationships(input.relationships, initial);
  const episodes: Record<string,EpisodeProgress> = {};
  if (record(input.episodes)) for (const [id, raw] of Object.entries(input.episodes)) {
    const ep = EPISODE_BY_ID[id];
    if (!ep || !record(raw)) continue;
    const fresh = createInitialEpisodeProgress(ep);
    const allowedEndings = new Set(ep.endings.map(e=>e.id));
    const unlockedEndingIds = strings(raw.unlockedEndingIds).filter(e=>allowedEndings.has(e));
    const nodeMap = new Map(ep.nodes.map(n=>[n.id,n]));
    const currentNodeId = typeof raw.currentNodeId === 'string' && nodeMap.has(raw.currentNodeId) ? raw.currentNodeId : fresh.currentNodeId;
    const history: HistoryEntry[] = [];
    if (Array.isArray(raw.history)) for (const entry of raw.history.slice(0,2000)) {
      if (!record(entry) || typeof entry.nodeId !== 'string' || typeof entry.timestamp !== 'string') continue;
      const node = nodeMap.get(entry.nodeId);
      if (node && node.speaker === entry.speaker) {
        history.push({...buildHistoryEntry(node,node.speaker==='player'),timestamp:entry.timestamp.slice(0,40),reaction:typeof entry.reaction==='string'?entry.reaction.slice(0,16):node.reaction});
      } else if (entry.speaker === 'player' && typeof entry.choiceId === 'string' && typeof entry.text === 'string') {
        const choice=ep.nodes.flatMap(n=>n.choices??[]).find(ch=>ch.id===entry.choiceId);
        if(choice) history.push({nodeId:entry.nodeId,speaker:'player',type:'text',isPlayer:true,text:choice.text,timestamp:entry.timestamp.slice(0,40),choiceId:choice.id});
      }
    }
    const checkpoints: CheckpointSnapshot[] = [];
    if (Array.isArray(raw.checkpoints)) for(const cp of raw.checkpoints.slice(0,ep.nodes.length)) {
      if(!record(cp)||typeof cp.nodeId!=='string'||typeof cp.id!=='string'||typeof cp.label!=='string'||!nodeMap.has(cp.nodeId)) continue;
      const length=count(cp.historyLength);
      if(length>history.length) continue;
      checkpoints.push({id:cp.id,nodeId:cp.nodeId,label:cp.label.slice(0,120),historyLength:length,flags:strings(cp.flags),relationships:cleanRelationships(cp.relationships,relationships)});
    }
    const lastEndingId=typeof raw.lastEndingId==='string'&&allowedEndings.has(raw.lastEndingId)?raw.lastEndingId:undefined;
    episodes[id]={...fresh,currentNodeId,history,flags:strings(raw.flags),checkpoints,unlockedEndingIds,completedCount:Math.max(unlockedEndingIds.length,count(raw.completedCount)),lastPlayedAt:count(raw.lastPlayedAt),isFinished:raw.isFinished===true&&!!lastEndingId,lastEndingId};
    // If the authored node changed in an update, resume from a clean start but keep discoveries.
    if (currentNodeId !== raw.currentNodeId) episodes[id]={...fresh,unlockedEndingIds,completedCount:episodes[id].completedCount,lastPlayedAt:episodes[id].lastPlayedAt};
  }
  const unlockedThemes=[...new Set<ThemeId>(['paper','midnight',...strings(input.unlockedThemes).filter((t):t is ThemeId=>themes.has(t as ThemeId))])];
  return {
    ...fallback,savedAt:count(input.savedAt),activeEpisodeId:typeof input.activeEpisodeId==='string'&&episodes[input.activeEpisodeId]?input.activeEpisodeId:null,
    episodes,globalFlags:strings(input.globalFlags),relationships,unlockedAchievements:strings(input.unlockedAchievements),
    unlockedThemes,unlockedBonusEpisodes:strings(input.unlockedBonusEpisodes),hintsUnlockedForNodes:strings(input.hintsUnlockedForNodes),
    settings,dailyCompletedDates:strings(input.dailyCompletedDates),totalChoicesMade:count(input.totalChoicesMade),episodesCompletedSinceAd:count(input.episodesCompletedSinceAd),
  };
}

export function loadSave(initial: SaveData['relationships']): SaveData {
  const fallback=createDefaultSave(initial);
  try {
    const raw=window.localStorage.getItem(STORAGE_KEY)??window.localStorage.getItem(LEGACY_STORAGE_KEY);
    return raw ? normalizeSave(JSON.parse(raw),initial)??fallback : fallback;
  } catch {return fallback;}
}

export function persistSave(save: SaveData): boolean {
  try {window.localStorage.setItem(STORAGE_KEY,JSON.stringify(save));return true;} catch {return false;}
}

export function parseSaveBackup(text:string,initial: SaveData['relationships']): SaveData|null {
  if(text.length>4_000_000) return null;
  try {const parsed=JSON.parse(text);if(!record(parsed)||!record(parsed.episodes)||typeof parsed.version!=='number'||!Number.isFinite(parsed.version))return null;return normalizeSave(parsed,initial);}catch{return null;}
}

export function clearSave(initial: SaveData['relationships']): SaveData {
  try {window.localStorage.removeItem(STORAGE_KEY);window.localStorage.removeItem(LEGACY_STORAGE_KEY);}catch{}
  return createDefaultSave(initial);
}
