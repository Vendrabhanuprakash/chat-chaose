import { AchievementDef, CollectionId, ThemeId } from '../engine/types';

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'first_reply',
    title: 'First Chaos',
    description: 'Finish your very first scenario.',
    icon: 'message',
  },
  {
    id: 'smooth_talker',
    title: 'Crisis Negotiator',
    description: 'Turn an office disaster into a win in Wrong Group.',
    icon: 'briefcase',
  },
  {
    id: 'busted_beach',
    title: 'SPF 50 Alibi',
    description: 'Survive Victor noticing your "sick day" photo.',
    icon: 'sun',
  },
  {
    id: 'birthday_hero',
    title: 'Cake Redemption',
    description: 'Save Maya’s birthday before midnight.',
    icon: 'gift',
  },
  {
    id: 'family_peacemaker',
    title: 'Thanksgiving Saved',
    description: 'Defuse the entire family group without muting anyone.',
    icon: 'users',
  },
  {
    id: 'hopeless_romantic',
    title: 'Read Between the Lines',
    description: 'Unlock a heartfelt ending in a Relationship Drama story.',
    icon: 'heart',
  },
  {
    id: 'detective',
    title: 'Receipt Collector',
    description: 'Solve a Mystery Investigation with the truth intact.',
    icon: 'search',
  },
  {
    id: 'night_owl',
    title: 'Left on Seen at 3 AM',
    description: 'Complete a late-night secret or stranger message story.',
    icon: 'moon',
  },
  {
    id: 'corner_office',
    title: 'Worth Every Penny',
    description: 'Win your raise in Salary Negotiation.',
    icon: 'award',
  },
  {
    id: 'campus_legend',
    title: 'Honor Roll Disaster',
    description: 'Complete a School & College chaos story.',
    icon: 'award',
  },
  {
    id: 'vip_contact',
    title: 'Backstage Pass',
    description: 'Keep Juno’s secret in a Celebrity Encounter story.',
    icon: 'star',
  },
  {
    id: 'group_survivor',
    title: 'Notifications Muted',
    description: 'Survive a Group Chat Chaos showdown.',
    icon: 'users',
  },
  {
    id: 'ending_hunter',
    title: 'Parallel Timelines',
    description: 'Discover 10 unique endings across any scenarios.',
    icon: 'layers',
  },
  {
    id: 'multiverse_regular',
    title: 'Inbox Regular',
    description: 'Complete 25 distinct scenarios.',
    icon: 'layers',
  },
  {
    id: 'ending_collector',
    title: 'Archive Fever',
    description: 'Discover 35 unique endings across the inbox.',
    icon: 'trophy',
  },
  {
    id: 'completionist',
    title: 'Master of the Inbox',
    description: 'Complete 50 distinct scenarios.',
    icon: 'trophy',
  },
  {
    id: 'secret_chaos',
    title: 'Professional Instigator',
    description: 'Unlock a Chaos or Secret ending.',
    icon: 'flame',
    secret: true,
  },
];

export interface CollectionDef {
  id: CollectionId;
  title: string;
  description: string;
  unlockCompletedCount: number;
}

export const STORY_COLLECTIONS: CollectionDef[] = [
  {
    id: 'essentials',
    title: 'Essential Chaos',
    description: 'Workplace blunders, campus spirals, and classic misunderstandings.',
    unlockCompletedCount: 0,
  },
  {
    id: 'social_chaos',
    title: 'Group & Social',
    description: 'High-stakes group chats, family drama, and awkward encounters.',
    unlockCompletedCount: 0,
  },
  {
    id: 'after_hours',
    title: 'After Hours',
    description: 'Stranger texts, relationship crossroads, and midnight secrets.',
    unlockCompletedCount: 2,
  },
  {
    id: 'vip_secrets',
    title: 'VIP & Investigations',
    description: 'Celebrity DMs, museum heists, and high-stakes mysteries.',
    unlockCompletedCount: 4,
  },
];

export interface ThemeOption {
  id: ThemeId;
  name: string;
  description: string;
  swatchBg: string;
  swatchAccent: string;
  unlockByAdOrCount?: number;
}

export const THEME_OPTIONS: ThemeOption[] = [
  {
    id: 'paper',
    name: 'Warm Paper',
    description: 'Classic daylight editorial linen.',
    swatchBg: '#F5F3EF',
    swatchAccent: '#E85D2A',
  },
  {
    id: 'midnight',
    name: 'Late Night',
    description: 'Cozy dark slate for midnight texting.',
    swatchBg: '#121316',
    swatchAccent: '#F07142',
  },
  {
    id: 'matcha',
    name: 'Matcha Studio',
    description: 'Calm botanical green daylight theme.',
    swatchBg: '#F2F5F0',
    swatchAccent: '#2E6F52',
    unlockByAdOrCount: 2,
  },
  {
    id: 'berry',
    name: 'Berry Pop',
    description: 'Warm plum accent on soft blush paper.',
    swatchBg: '#F8F2F4',
    swatchAccent: '#B23A5D',
    unlockByAdOrCount: 4,
  },
  {
    id: 'slate',
    name: 'Signal Blue',
    description: 'Crisp ocean dark mode for suspense runs.',
    swatchBg: '#0F141A',
    swatchAccent: '#3898C4',
    unlockByAdOrCount: 6,
  },
];
