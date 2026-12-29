import { VALID_CHARACTER_IDS } from '../src/data/characters';
import { ALL_EPISODES, CATEGORY_ORDER } from '../src/data/episodes';
import { validateAllEpisodes } from '../src/engine/validator';

const result = validateAllEpisodes(ALL_EPISODES, VALID_CHARACTER_IDS);

console.log(`Validated ${ALL_EPISODES.length} scenarios.`);
let totalNodes = 0;
let totalEndings = 0;
let totalChoices = 0;
let totalStickers = 0;
let totalCalls = 0;
let totalEvidence = 0;
let totalSwitches = 0;
const catCounts: Record<string, number> = {};

for (const ep of ALL_EPISODES) {
  totalNodes += ep.nodes.length;
  totalEndings += ep.endings.length;
  totalChoices += ep.nodes.reduce((sum, n) => sum + (n.choices?.length ?? 0), 0);
  totalStickers += ep.nodes.filter((n) => n.type === 'sticker' || Boolean(n.sticker)).length;
  totalCalls += ep.nodes.filter((n) => n.type === 'call' || Boolean(n.call)).length;
  totalEvidence += ep.nodes.filter((n) => n.type === 'evidence' || Boolean(n.evidence)).length;
  totalSwitches += ep.nodes.filter((n) => n.type === 'channel_switch').length;
  catCounts[ep.category] = (catCounts[ep.category] ?? 0) + 1;
}

console.log(`Total nodes: ${totalNodes}`);
console.log(`Total player choices: ${totalChoices}`);
console.log(`Total endings: ${totalEndings}`);
console.log(`Stickers: ${totalStickers} | Calls: ${totalCalls} | Evidence: ${totalEvidence} | Channel switches: ${totalSwitches}`);
console.log('Category distribution:');
for (const cat of CATEGORY_ORDER) {
  console.log(`  ${cat}: ${catCounts[cat] ?? 0}`);
}

if (result.warnings.length > 0) {
  console.warn(`Warnings (${result.warnings.length}):`);
  for (const w of result.warnings) {
    console.warn(`  [${w.episodeId}] ${w.code}: ${w.message}`);
  }
}

if (!result.valid) {
  console.error(`Errors (${result.errors.length}):`);
  for (const e of result.errors) {
    console.error(`  [${e.episodeId}] ${e.code}: ${e.message}`);
  }
  process.exit(1);
}

console.log(`ALL ${ALL_EPISODES.length} SCENARIOS PASSED VALIDATION WITH ZERO ERRORS.`);
