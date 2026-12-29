import { CategoryId, CollectionId, DailyChallenge, Episode } from '../../engine/types';
import { ACT_PACKS_A } from './act_packs_a';
import { ACT_PACKS_B } from './act_packs_b';
import { COMEDY_EPISODES } from './comedy';
import { VILLAGE_EPISODE } from './village';
import { RELAY_EPISODE } from './relay';
import { CASE_FILE_EPISODES } from './case_files';
import { DRAMA_EPISODES } from './drama';
import { applyEpisodeExpansions } from './enrich';
import { HORROR_EPISODES } from './horror';
import { MYSTERY_EPISODES } from './mystery';
import { ROMANCE_EPISODES } from './romance';

import collegeAndWorkJson from '../scenarios/college_and_work.json';
import relationshipsAndFriendshipJson from '../scenarios/relationships_and_friendship.json';
import strangersAndSecretsJson from '../scenarios/strangers_and_secrets.json';
import familyAndMisunderstandingsJson from '../scenarios/family_and_misunderstandings.json';
import awkwardAndGroupChaosJson from '../scenarios/awkward_and_group_chaos.json';
import celebrityAndMysteryJson from '../scenarios/celebrity_and_mystery.json';

const COLLECTION_BY_CATEGORY: Record<CategoryId, CollectionId> = {
  workplace_comedy: 'essentials',
  school_college: 'essentials',
  misunderstandings: 'essentials',
  family: 'social_chaos',
  friendship_betrayal: 'social_chaos',
  awkward_social: 'social_chaos',
  group_chaos: 'social_chaos',
  relationship_drama: 'after_hours',
  stranger_texts: 'after_hours',
  secrets: 'after_hours',
  celebrity: 'vip_secrets',
  mystery: 'vip_secrets',
};

const BASE_EPISODES: Episode[] = [
  ...COMEDY_EPISODES,
  ...ROMANCE_EPISODES,
  ...MYSTERY_EPISODES,
  ...HORROR_EPISODES,
  ...DRAMA_EPISODES,
].sort((a, b) => a.number - b.number);

const EXPANDED_CORE: Episode[] = applyEpisodeExpansions(BASE_EPISODES, [
  ...ACT_PACKS_A,
  ...ACT_PACKS_B,
]).map((ep) => ({
  ...ep,
  collectionId: ep.collectionId ?? COLLECTION_BY_CATEGORY[ep.category],
}));

const JSON_SCENARIOS: Episode[] = [
  ...(collegeAndWorkJson as unknown as Episode[]),
  ...(relationshipsAndFriendshipJson as unknown as Episode[]),
  ...(strangersAndSecretsJson as unknown as Episode[]),
  ...(familyAndMisunderstandingsJson as unknown as Episode[]),
  ...(awkwardAndGroupChaosJson as unknown as Episode[]),
  ...(celebrityAndMysteryJson as unknown as Episode[]),
].map((ep) => ({
  ...ep,
  collectionId: ep.collectionId ?? COLLECTION_BY_CATEGORY[ep.category],
}));

export const ALL_EPISODES: Episode[] = [...EXPANDED_CORE, ...JSON_SCENARIOS, ...CASE_FILE_EPISODES, RELAY_EPISODE, VILLAGE_EPISODE].sort(
  (a, b) => a.number - b.number
);

export const EPISODE_BY_ID: Record<string, Episode> = Object.fromEntries(
  ALL_EPISODES.map((ep) => [ep.id, ep])
);

export const CATEGORY_META: Record<
  CategoryId,
  { label: string; shortLabel: string; description: string; accent: string }
> = {
  workplace_comedy: {
    label: 'Workplace Comedy',
    shortLabel: 'Work',
    description: 'Office blunders, coffee mutinies, and suspicious sick days.',
    accent: '#E85D2A',
  },
  relationship_drama: {
    label: 'Relationship Drama',
    shortLabel: 'Romance',
    description: 'Adult sparks, fake dates, and honest turning points.',
    accent: '#B84A39',
  },
  stranger_texts: {
    label: 'Stranger Texts',
    shortLabel: 'Strangers',
    description: 'Wrong numbers, cryptic warnings, and unexpected dogs.',
    accent: '#3A5F80',
  },
  misunderstandings: {
    label: 'Funny Misunderstandings',
    shortLabel: 'Mix-ups',
    description: 'Autocorrect disasters, swapped deliveries, and sharpie notes.',
    accent: '#C8602D',
  },
  school_college: {
    label: 'School & College',
    shortLabel: 'Campus',
    description: 'Lab foam, reply-all decks, and thermostat treaties.',
    accent: '#3B6E5C',
  },
  friendship_betrayal: {
    label: 'Friendship & Betrayal',
    shortLabel: 'Friends',
    description: 'Uncropped screenshots, borrowed jackets, and real apologies.',
    accent: '#9B3D60',
  },
  family: {
    label: 'Family Conversations',
    shortLabel: 'Family',
    description: 'Group chat chaos, $4 listings, and Taco Tuesdays.',
    accent: '#9A6330',
  },
  mystery: {
    label: 'Mystery Investigations',
    shortLabel: 'Mystery',
    description: 'Swapped paintings, lost phones, and sharp receipts.',
    accent: '#1D6F63',
  },
  awkward_social: {
    label: 'Awkward Social',
    shortLabel: 'Awkward',
    description: 'Wrong waves, DIY bangs, and even-split bill debates.',
    accent: '#48527A',
  },
  celebrity: {
    label: 'Celebrity Encounters',
    shortLabel: 'VIP',
    description: 'Backstage panics, secret demos, and bad café disguises.',
    accent: '#C8523B',
  },
  group_chaos: {
    label: 'Group Chat Chaos',
    shortLabel: 'Groups',
    description: 'Holiday swaps, spreadsheet wars, and midnight trumpets.',
    accent: '#B23A5D',
  },
  secrets: {
    label: 'Unexpected Secrets',
    shortLabel: 'Secrets',
    description: 'Brass keys, hotel receipts, and 3-year time capsules.',
    accent: '#57534E',
  },
};

export const CATEGORY_ORDER: CategoryId[] = [
  'workplace_comedy',
  'relationship_drama',
  'stranger_texts',
  'misunderstandings',
  'school_college',
  'friendship_betrayal',
  'family',
  'mystery',
  'awkward_social',
  'celebrity',
  'group_chaos',
  'secrets',
];

export function getTotalEndingCount(): number {
  return ALL_EPISODES.reduce((sum, ep) => sum + ep.endings.length, 0);
}

export function getDailyChallenge(completedDates: string[]): DailyChallenge {
  const now = new Date();
  const dateKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
    now.getDate()
  ).padStart(2, '0')}`;
  const seed = now.getFullYear() * 372 + (now.getMonth() + 1) * 31 + now.getDate();
  const episode = ALL_EPISODES[seed % ALL_EPISODES.length];
  const rareEnding =
    episode.endings.find((e) => e.rarity === 'rare' || e.rarity === 'secret') ??
    episode.endings[0];

  return {
    dateKey,
    episodeId: episode.id,
    targetEndingId: rareEnding.id,
    title: `Today's Twist: ${episode.title}`,
    description: `Unlock "${rareEnding.title}" in #${episode.number}.`,
    completed: completedDates.includes(dateKey),
  };
}
