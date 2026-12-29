import { GameSettings, RelationshipStat, SaveData } from './types';

const STORAGE_KEY = 'inbox_chaos_save_v1';
const LEGACY_STORAGE_KEY = 'chat_chaos_save_v1';
const SAVE_VERSION = 2;

export const DEFAULT_SETTINGS: GameSettings = {
  theme: 'paper',
  sfxEnabled: true,
  musicEnabled: false,
  hapticsEnabled: true,
  instantMode: false,
  reducedMotion: false,
  textSize: 'md',
  highContrast: false,
};

export function createDefaultSave(
  initialRelationships: Record<string, Record<RelationshipStat, number>>
): SaveData {
  return {
    version: SAVE_VERSION,
    activeEpisodeId: null,
    episodes: {},
    globalFlags: [],
    relationships: initialRelationships,
    unlockedAchievements: [],
    unlockedThemes: ['paper', 'midnight'],
    unlockedBonusEpisodes: [],
    hintsUnlockedForNodes: [],
    settings: { ...DEFAULT_SETTINGS },
    dailyCompletedDates: [],
    totalChoicesMade: 0,
    episodesCompletedSinceAd: 0,
  };
}

export function loadSave(
  initialRelationships: Record<string, Record<RelationshipStat, number>>
): SaveData {
  const fallback = createDefaultSave(initialRelationships);
  try {
    const raw =
      window.localStorage.getItem(STORAGE_KEY) ??
      window.localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    if (!parsed || typeof parsed !== 'object') return fallback;

    const mergedRelationships: Record<string, Record<RelationshipStat, number>> = {
      ...initialRelationships,
    };
    if (parsed.relationships && typeof parsed.relationships === 'object') {
      for (const [charId, stats] of Object.entries(parsed.relationships)) {
        mergedRelationships[charId] = {
          ...(initialRelationships[charId] ?? {
            trust: 50,
            friendship: 50,
            respect: 50,
            suspicion: 15,
            romance: 20,
          }),
          ...stats,
        };
      }
    }

    return {
      version: SAVE_VERSION,
      activeEpisodeId: typeof parsed.activeEpisodeId === 'string' ? parsed.activeEpisodeId : null,
      episodes: parsed.episodes && typeof parsed.episodes === 'object' ? parsed.episodes : {},
      globalFlags: Array.isArray(parsed.globalFlags) ? parsed.globalFlags : [],
      relationships: mergedRelationships,
      unlockedAchievements: Array.isArray(parsed.unlockedAchievements)
        ? parsed.unlockedAchievements
        : [],
      unlockedThemes: Array.isArray(parsed.unlockedThemes)
        ? Array.from(new Set(['paper', 'midnight', ...parsed.unlockedThemes]))
        : ['paper', 'midnight'],
      unlockedBonusEpisodes: Array.isArray(parsed.unlockedBonusEpisodes)
        ? parsed.unlockedBonusEpisodes
        : [],
      hintsUnlockedForNodes: Array.isArray(parsed.hintsUnlockedForNodes)
        ? parsed.hintsUnlockedForNodes
        : [],
      settings: {
        ...DEFAULT_SETTINGS,
        ...(parsed.settings ?? {}),
      },
      dailyCompletedDates: Array.isArray(parsed.dailyCompletedDates)
        ? parsed.dailyCompletedDates
        : [],
      totalChoicesMade:
        typeof parsed.totalChoicesMade === 'number' ? parsed.totalChoicesMade : 0,
      episodesCompletedSinceAd:
        typeof parsed.episodesCompletedSinceAd === 'number'
          ? parsed.episodesCompletedSinceAd
          : 0,
    };
  } catch {
    return fallback;
  }
}

export function persistSave(save: SaveData): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
  } catch {
    // Gracefully ignore storage quota / privacy mode errors
  }
}

export function clearSave(
  initialRelationships: Record<string, Record<RelationshipStat, number>>
): SaveData {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
    window.localStorage.removeItem(LEGACY_STORAGE_KEY);
  } catch {
    // ignore
  }
  return createDefaultSave(initialRelationships);
}
