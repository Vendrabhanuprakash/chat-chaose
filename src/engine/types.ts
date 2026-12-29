export type CategoryId =
  | 'relationship_drama'
  | 'stranger_texts'
  | 'misunderstandings'
  | 'school_college'
  | 'workplace_comedy'
  | 'friendship_betrayal'
  | 'family'
  | 'mystery'
  | 'awkward_social'
  | 'celebrity'
  | 'group_chaos'
  | 'secrets';

export type CollectionId = 'essentials' | 'social_chaos' | 'after_hours' | 'vip_secrets';

export type Expression =
  | 'neutral'
  | 'happy'
  | 'shocked'
  | 'confused'
  | 'disappointed'
  | 'angry'
  | 'smirk'
  | 'worried'
  | 'embarrassed'
  | 'amused';

export type MessageType = 'text' | 'image' | 'voice' | 'sticker' | 'system' | 'call' | 'evidence' | 'channel_switch';

export type RelationshipStat = 'trust' | 'friendship' | 'respect' | 'suspicion' | 'romance';

export interface RelationshipDelta {
  characterId: string;
  stat: RelationshipStat;
  delta: number;
  note?: string;
}

export interface Condition {
  flag?: string;
  notFlag?: string;
  globalFlag?: string;
  notGlobalFlag?: string;
  minRel?: {
    characterId: string;
    stat: RelationshipStat;
    value: number;
  };
  maxRel?: {
    characterId: string;
    stat: RelationshipStat;
    value: number;
  };
}

export interface ImageAttachment {
  scene:
    | 'beach_selfie'
    | 'office_meme'
    | 'birthday_cake'
    | 'family_vase'
    | 'cafe_latte'
    | 'rain_window'
    | 'lost_lockscreen'
    | 'wax_invite'
    | 'elevator_mirror'
    | 'empty_hallway'
    | 'tower_map'
    | 'old_chat_photo'
    | 'paystub_chart'
    | 'weird_office'
    | 'project_slides'
    | 'rooftop_sunset';
  caption: string;
  timestamp?: string;
}

export interface VoiceAttachment {
  durationSec: number;
  transcript: string;
  mood: 'frantic' | 'whisper' | 'warm' | 'deadpan' | 'static';
}

export interface CallAttachment {
  callerId: string;
  status: 'incoming' | 'missed' | 'ended';
  label: string;
  durationSec?: number;
  note?: string;
}

export interface EvidenceAttachment {
  title: string;
  detail: string;
  source?: string;
  isContradiction?: boolean;
}

export interface StickerAttachment {
  id:
    | 'screaming_cat'
    | 'side_eye'
    | 'trash_fire'
    | 'chef_kiss'
    | 'mic_drop'
    | 'tiny_violin'
    | 'popcorn'
    | 'crown'
    | 'sweat_smile'
    | 'ghost_wave';
  caption: string;
  tone?: 'funny' | 'chaotic' | 'sweet' | 'shock' | 'cool';
}

export type ChoiceKind =
  | 'reply'
  | 'dm'
  | 'reveal'
  | 'hide'
  | 'evidence'
  | 'call_answer'
  | 'call_decline'
  | 'contradiction';

export interface ChoiceOption {
  id: string;
  text: string;
  next: string;
  tone?: 'bold' | 'kind' | 'funny' | 'honest' | 'sly' | 'calm' | 'dramatic';
  kind?: ChoiceKind;
  setFlags?: string[];
  setGlobalFlags?: string[];
  relationships?: RelationshipDelta[];
  condition?: Condition;
  hint?: string;
  reactionEmoji?: string;
  sfx?: 'incoming' | 'outgoing' | 'comedy' | 'suspense' | 'emotional' | 'shock' | 'ping' | 'achievement';
}

export interface OrderingPuzzle {
  title: string;
  prompt: string;
  items: { id: string; label: string }[];
  correctOrder: string[];
  solvedFlag: string;
  successText: string;
}

export interface DialogueNode {
  id: string;
  speaker: string; // characterId or 'player' or 'system'
  text: string;
  type?: MessageType;
  expression?: Expression;
  typingDelayMs?: number;
  timestamp?: string;
  next?: string;
  conditionalNext?: Array<{ condition: Condition; next: string }>;
  choices?: ChoiceOption[];
  setFlags?: string[];
  setGlobalFlags?: string[];
  relationships?: RelationshipDelta[];
  reaction?: string; // emoji reaction attached to previous message
  image?: ImageAttachment;
  voice?: VoiceAttachment;
  call?: CallAttachment;
  evidence?: EvidenceAttachment;
  sticker?: StickerAttachment;
  channelLabel?: string; // e.g., "Private DM · Alex" or "Group · All-Hands"
  checkpointLabel?: string;
  sfx?: 'incoming' | 'outgoing' | 'comedy' | 'suspense' | 'emotional' | 'shock' | 'ping' | 'achievement';
  endingId?: string;
  unlockAchievement?: string;
  hintText?: string;
  orderingPuzzle?: OrderingPuzzle;
  memoryTag?: string; // optional label shown subtly when a past-episode flag fires
  condition?: Condition; // if unmet, node may be skipped by conditionalNext or shown fallback
}

export type EndingRarity = 'common' | 'rare' | 'secret' | 'chaos';

export interface EndingDef {
  id: string;
  title: string;
  subtitle: string;
  summary: string;
  speaker: string;
  expression: Expression;
  rarity: EndingRarity;
  accentColor: string;
  achievementId?: string;
  quote: string;
}

export interface Episode {
  id: string;
  number: number;
  title: string;
  category: CategoryId;
  tagline: string;
  previewText: string;
  previewTime: string;
  unreadCount: number;
  isGroup: boolean;
  participants: string[];
  primaryCharacter: string;
  estimatedMinutes: number;
  startNodeId: string;
  nodes: DialogueNode[];
  endings: EndingDef[];
  mood: 'bright' | 'warm' | 'noir' | 'eerie' | 'crisp';
  requiresUnlock?: boolean; // optional rewarded ad / completed count unlock
  unlockRequirementCount?: number;
  collectionId?: CollectionId;
  isHidden?: boolean;
  memoryHint?: string;
}

export interface CharacterDef {
  id: string;
  name: string;
  role: string;
  bio: string;
  age?: string;
  textingStyle: string;
  avatarUrl?: string; // generated illustration
  avatarType: 'image' | 'svg';
  bgColor: string;
  accentColor: string;
  isMainCast: boolean;
  defaultStats: Record<RelationshipStat, number>;
  traits: string[];
}

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  icon: string;
  secret?: boolean;
}

export interface HistoryEntry {
  nodeId: string;
  speaker: string;
  text: string;
  type: MessageType;
  timestamp: string;
  expression?: Expression;
  reaction?: string;
  image?: ImageAttachment;
  voice?: VoiceAttachment;
  call?: CallAttachment;
  evidence?: EvidenceAttachment;
  sticker?: StickerAttachment;
  channelLabel?: string;
  isPlayer?: boolean;
  choiceId?: string;
  checkpointLabel?: string;
  memoryTag?: string;
}

export interface CheckpointSnapshot {
  id: string;
  label: string;
  nodeId: string;
  historyLength: number;
  flags: string[];
  relationships: Record<string, Record<RelationshipStat, number>>;
}

export interface EpisodeProgress {
  episodeId: string;
  currentNodeId: string;
  history: HistoryEntry[];
  flags: string[];
  checkpoints: CheckpointSnapshot[];
  unlockedEndingIds: string[];
  completedCount: number;
  lastPlayedAt: number;
  isFinished: boolean;
  lastEndingId?: string;
}

export type ThemeId = 'paper' | 'midnight' | 'matcha' | 'berry' | 'slate';

export interface GameSettings {
  theme: ThemeId;
  sfxEnabled: boolean;
  musicEnabled: boolean;
  hapticsEnabled: boolean;
  instantMode: boolean;
  reducedMotion: boolean;
  textSize: 'sm' | 'md' | 'lg';
  highContrast: boolean;
}

export interface DailyChallenge {
  dateKey: string;
  episodeId: string;
  targetEndingId?: string;
  title: string;
  description: string;
  completed: boolean;
}

export interface SaveData {
  version: number;
  savedAt?: number;
  activeEpisodeId: string | null;
  episodes: Record<string, EpisodeProgress>;
  globalFlags: string[];
  relationships: Record<string, Record<RelationshipStat, number>>;
  unlockedAchievements: string[];
  unlockedThemes: ThemeId[];
  unlockedBonusEpisodes: string[];
  hintsUnlockedForNodes: string[];
  settings: GameSettings;
  dailyCompletedDates: string[];
  totalChoicesMade: number;
  episodesCompletedSinceAd: number;
}

export interface ValidationIssue {
  episodeId: string;
  severity: 'error' | 'warning';
  code:
    | 'DUPLICATE_NODE_ID'
    | 'DUPLICATE_CHOICE_ID'
    | 'DUPLICATE_ENDING_ID'
    | 'MISSING_START_NODE'
    | 'BROKEN_LINK'
    | 'MISSING_CHARACTER'
    | 'MISSING_ENDING'
    | 'UNREACHABLE_NODE'
    | 'UNREACHABLE_ENDING'
    | 'POSSIBLE_LOOP'
    | 'INVALID_CONDITION'
    | 'DEAD_END';
  message: string;
  nodeId?: string;
}
