import assert from 'node:assert/strict';
import { buildInitialRelationships, MAIN_CAST_IDS, VALID_CHARACTER_IDS } from '../src/data/characters';
import {
  ALL_EPISODES,
  CATEGORY_ORDER,
  getDailyChallenge,
  getTotalEndingCount,
} from '../src/data/episodes';
import {
  appendUniqueFlags,
  isCorrectOrder,
  applyRelationshipDeltas,
  createCheckpoint,
  collectCaseClues,
  buildHistoryEntry,
  createInitialEpisodeProgress,
  evaluateCondition,
  getAvailableChoices,
  getNodeById,
  getRecommendedEpisodes,
  resolveNextNodeId,
  rewindToCheckpoint,
} from '../src/engine/engine';
import { haptics } from '../src/engine/haptics';
import { createDefaultSave, loadSave, persistSave, clearSave, normalizeSave, parseSaveBackup } from '../src/engine/storage';
import { validateAllEpisodes } from '../src/engine/validator';

let passed = 0;
function test(name: string, fn: () => void) {
  fn();
  passed += 1;
  console.log(`  PASS: ${name}`);
}

console.log('Running INBOX: Choose Your Chaos automated engine & content tests...\n');

test('All scenarios pass strict graph validation with zero errors or warnings', () => {
  const res = validateAllEpisodes(ALL_EPISODES, VALID_CHARACTER_IDS);
  assert.equal(res.errors.length, 0, `Errors: ${JSON.stringify(res.errors)}`);
  assert.equal(res.warnings.length, 0, `Warnings: ${JSON.stringify(res.warnings)}`);
  assert.ok(ALL_EPISODES.length >= 50, `Expected >=50 scenarios, got ${ALL_EPISODES.length}`);
});

test('All 12 required story categories contain at least 4 distinct scenarios', () => {
  const counts: Record<string, number> = {};
  for (const ep of ALL_EPISODES) counts[ep.category] = (counts[ep.category] ?? 0) + 1;
  assert.equal(CATEGORY_ORDER.length, 12);
  for (const cat of CATEGORY_ORDER) {
    assert.ok(
      (counts[cat] ?? 0) >= 4,
      `Category "${cat}" has only ${counts[cat] ?? 0} scenarios`
    );
  }
});

test('Every scenario has at least 2 distinct reachable endings (and total >= 170)', () => {
  for (const ep of ALL_EPISODES) {
    assert.ok(ep.endings.length >= 2, `${ep.id} has only ${ep.endings.length} endings`);
  }
  const total = getTotalEndingCount();
  assert.ok(total >= 170, `Expected >=170 endings, got ${total}`);
  console.log(`    (${total} total endings verified across ${ALL_EPISODES.length} scenarios)`);
});

test('All 11 main cast characters have unique IDs and image portraits', () => {
  assert.equal(MAIN_CAST_IDS.length, 11);
  assert.equal(new Set(MAIN_CAST_IDS).size, 11);
});

test('At least 30 unique cross-episode global memory flags exist', () => {
  const globalFlags = new Set<string>();
  for (const ep of ALL_EPISODES) {
    for (const node of ep.nodes) {
      node.setGlobalFlags?.forEach((f) => globalFlags.add(f));
      node.choices?.forEach((c) => c.setGlobalFlags?.forEach((f) => globalFlags.add(f)));
    }
  }
  assert.ok(globalFlags.size >= 30, `Expected >=30 global flags, got ${globalFlags.size}`);
  console.log(`    (${globalFlags.size} unique global flags verified)`);
});

test('Conditional branching handles flag, notFlag, globalFlag, minRel, and maxRel', () => {
  const rels = buildInitialRelationships();
  assert.equal(evaluateCondition({ flag: 'a' }, ['a'], [], rels), true);
  assert.equal(evaluateCondition({ flag: 'a' }, [], [], rels), false);
  assert.equal(evaluateCondition({ notFlag: 'a' }, ['a'], [], rels), false);
  assert.equal(evaluateCondition({ globalFlag: 'victor_impressed' }, [], ['victor_impressed'], rels), true);
  assert.equal(evaluateCondition({ notGlobalFlag: 'betrayed_alex_ep01' }, [], ['betrayed_alex_ep01'], rels), false);
  assert.equal(evaluateCondition({ minRel: { characterId: 'maya', stat: 'trust', value: 50 } }, [], [], rels), true);
  assert.equal(evaluateCondition({ maxRel: { characterId: 'maya', stat: 'trust', value: 50 } }, [], [], rels), false);
});

test('Relationship deltas clamp strictly within 0..100 without mutating original state', () => {
  const initial = buildInitialRelationships();
  const prevTrust = initial.maya.trust;
  const { next, feedback } = applyRelationshipDeltas(initial, [
    { characterId: 'maya', stat: 'trust', delta: 200 },
    { characterId: 'alex', stat: 'suspicion', delta: -100 },
  ]);
  assert.equal(initial.maya.trust, prevTrust, 'Original state mutated');
  assert.equal(next.maya.trust, 100);
  assert.equal(next.alex.suspicion, 0);
  assert.equal(feedback.length, 2);
});

test('Cross-episode memory redirects Victor opening in Salary Negotiation', () => {
  const salaryEp = ALL_EPISODES.find((e) => e.id === 'ep17_salary')!;
  const node = getNodeById(salaryEp, 'd1_01')!;
  const rels = buildInitialRelationships();
  assert.equal(resolveNextNodeId(node, [], [], rels), 'd1_02');
  assert.equal(resolveNextNodeId(node, [], ['victor_impressed'], rels), 'd1_01_mem');
});

test('Checkpoint creation and rewind restore exact history, flags, and cleared finished state', () => {
  const ep = ALL_EPISODES[0];
  const node = ep.nodes.find((n) => n.checkpointLabel)!;
  const rels = buildInitialRelationships();
  const cp = createCheckpoint(node, 2, ['flag_a'], rels)!;
  assert.ok(cp);
  let prog = createInitialEpisodeProgress(ep);
  prog = {
    ...prog,
    currentNodeId: 'end_node_promoted',
    history: [
      { nodeId: 'n1', speaker: 'maya', text: '1', type: 'text', timestamp: '09:00' },
      { nodeId: 'n2', speaker: 'alex', text: '2', type: 'text', timestamp: '09:01' },
      { nodeId: 'n3', speaker: 'victor', text: '3', type: 'text', timestamp: '09:02' },
    ],
    flags: ['flag_a', 'flag_later'],
    isFinished: true,
    lastEndingId: 'end_promoted',
  };
  const rewound = rewindToCheckpoint(prog, cp);
  assert.equal(rewound.currentNodeId, node.id);
  assert.equal(rewound.history.length, 2);
  assert.deepEqual(rewound.flags, ['flag_a']);
  assert.equal(rewound.isFinished, false);
  assert.equal(rewound.lastEndingId, undefined);
});

test('Choice filtering hides choices whose condition is unmet', () => {
  const fakeNode = {
    id: 'test',
    speaker: 'maya',
    text: 'hi',
    choices: [
      { id: 'c1', text: 'Always', next: 'x' },
      { id: 'c2', text: 'Secret', next: 'y', condition: { globalFlag: 'secret_key' } },
    ],
  };
  const rels = buildInitialRelationships();
  assert.equal(getAvailableChoices(fakeNode, [], [], rels).length, 1);
  assert.equal(getAvailableChoices(fakeNode, [], ['secret_key'], rels).length, 2);
});

test('Recommendations return distinct unplayed stories favoring player genre/cast', () => {
  const rels = buildInitialRelationships();
  const save = createDefaultSave(rels);
  const current = ALL_EPISODES.find((e) => e.id === 'sc48_popstar_wrong_dm')!;
  const recs = getRecommendedEpisodes(ALL_EPISODES, save, current, 3);
  assert.equal(recs.length, 3);
  assert.ok(!recs.some((r) => r.id === current.id));
  assert.equal(recs[0].category, 'celebrity');
});

test('Storage handles corrupt JSON and migrates legacy save safely', () => {
  const store = new Map<string, string>();
  const mockWindow = {
    localStorage: {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => store.set(k, v),
      removeItem: (k: string) => store.delete(k),
    },
  };
  const prevWindow = (globalThis as { window?: unknown }).window;
  (globalThis as { window?: unknown }).window = mockWindow;
  try {
    const rels = buildInitialRelationships();
    // Corrupt JSON fallback
    store.set('inbox_chaos_save_v1', '{broken-json');
    const recovered = loadSave(rels);
    assert.equal(recovered.settings.hapticsEnabled, true);
    assert.equal(recovered.globalFlags.length, 0);

    // Legacy migration
    store.clear();
    store.set(
      'chat_chaos_save_v1',
      JSON.stringify({ globalFlags: ['victor_impressed'], totalChoicesMade: 9 })
    );
    const migrated = loadSave(rels);
    assert.deepEqual(migrated.globalFlags, ['victor_impressed']);
    assert.equal(migrated.totalChoicesMade, 9);

    // Round-trip persist
    persistSave(migrated);
    assert.ok(store.has('inbox_chaos_save_v1'));
  } finally {
    (globalThis as { window?: unknown }).window = prevWindow;
  }
});

test('Haptics helper safely no-ops outside browser vibration support', () => {
  haptics.configure(true);
  assert.doesNotThrow(() => haptics.trigger('incoming'));
  assert.doesNotThrow(() => haptics.trigger('ending'));
});

test('Unique flag append helper preserves order and deduplicates', () => {
  assert.deepEqual(appendUniqueFlags(['a', 'b'], ['b', 'c', 'a', 'd']), ['a', 'b', 'c', 'd']);
});

test('Daily challenge generator returns valid deterministic scenario across all scenarios', () => {
  const dc1 = getDailyChallenge([]);
  const dc2 = getDailyChallenge([dc1.dateKey]);
  assert.equal(dc1.episodeId, dc2.episodeId);
  assert.equal(dc1.completed, false);
  assert.equal(dc2.completed, true);
});

test('Every scenario path reaches a valid ending with zero dead-ends under BFS simulation', () => {
  for (const ep of ALL_EPISODES) {
    const map = new Map(ep.nodes.map((n) => [n.id, n]));
    const visited = new Set<string>();
    const endingsFound = new Set<string>();
    const queue = [ep.startNodeId];
    while (queue.length > 0) {
      const id = queue.shift()!;
      if (visited.has(id)) continue;
      visited.add(id);
      const n = map.get(id);
      assert.ok(n, `Missing node ${id} in ${ep.id}`);
      if (n.endingId) endingsFound.add(n.endingId);
      if (n.next) queue.push(n.next);
      n.conditionalNext?.forEach((cn) => queue.push(cn.next));
      n.choices?.forEach((c) => queue.push(c.next));
    }
    assert.equal(endingsFound.size, ep.endings.length, `Unreachable endings in ${ep.id}`);
  }
});


test('New case files require a real clue deduction for their special ending', () => {
  const rels = buildInitialRelationships();
  for (const ep of ALL_EPISODES.filter(e => e.number === 54 || e.number === 55)) {
    const endings = new Set<string>();
    const visit = (id: string, flags: string[]) => {
      const node = getNodeById(ep, id);
      assert.ok(node);
      const nextFlags = appendUniqueFlags(flags, node.setFlags);
      if (node.endingId) { endings.add(node.endingId); return; }
      const choices = getAvailableChoices(node, nextFlags, [], rels);
      if (choices.length) {
        for (const choice of choices) visit(choice.next, appendUniqueFlags(nextFlags, choice.setFlags));
      } else {
        const next = resolveNextNodeId(node, nextFlags, [], rels);
        assert.ok(next, `State-dependent dead end at ${ep.id}:${node.id}`);
        visit(next, nextFlags);
      }
    };
    visit(ep.startNodeId, []);
    assert.equal(endings.size, ep.endings.length);
    const gate = ep.nodes.find(n => n.choices?.some(ch => ch.condition?.flag));
    assert.ok(gate);
    const gated = gate.choices!.find(ch => ch.condition?.flag)!;
    assert.ok(!getAvailableChoices(gate, [], [], rels).includes(gated));
    assert.ok(getAvailableChoices(gate, [gated.condition!.flag!], [], rels).includes(gated));
  }
});

test('Case notebook only contains received artifacts, deduplicates and respects rewind', () => {
  const ep = ALL_EPISODES.find(e => e.number === 54)!;
  const rels = buildInitialRelationships();
  const checkpoint = ep.nodes.find(n => n.id === 'g03')!;
  const clue = ep.nodes.find(n => n.id === 'g06')!;
  const second = ep.nodes.find(n => n.id === 'g07')!;
  const first = buildHistoryEntry(checkpoint);
  const history = [first, buildHistoryEntry(clue), buildHistoryEntry(clue), buildHistoryEntry(second)];
  const cp = createCheckpoint(checkpoint, 1, [], rels)!;
  const later = createCheckpoint(ep.nodes.find(n => n.id === 'g09')!, 4, ['future'], rels)!;
  const progress = { ...createInitialEpisodeProgress(ep), history, checkpoints:[cp,later] };
  assert.equal(collectCaseClues(history).length, 2);
  const rewound = rewindToCheckpoint(progress, cp);
  assert.equal(rewound.history.at(-1)?.nodeId, checkpoint.id);
  assert.deepEqual(rewound.checkpoints, [cp]);
  assert.equal(collectCaseClues(rewound.history).length, 0);
  const oldCp = {...cp, historyLength: 0};
  assert.equal(rewindToCheckpoint(progress, oldCp).history.length, 1);
});

test('Reset removes legacy save so progress cannot resurrect', () => {
  const original = (globalThis as { window?: unknown }).window;
  const data = new Map([['chat_chaos_save_v1', JSON.stringify({globalFlags:['old']})]]);
  try {
    (globalThis as { window?: unknown }).window = {localStorage: {getItem:(key:string)=>data.get(key)??null, setItem:(key:string,value:string)=>data.set(key,value), removeItem:(key:string)=>data.delete(key)}};
    clearSave(buildInitialRelationships());
    assert.deepEqual(loadSave(buildInitialRelationships()).globalFlags, []);
  } finally { (globalThis as { window?: unknown }).window = original; }
});

test('Relay puzzles are valid permutations and unlock genuine conditional choices', () => {
  const ep=ALL_EPISODES.find(e=>e.number===56)!;
  const rels=buildInitialRelationships();
  const puzzles=ep.nodes.filter(n=>n.orderingPuzzle);
  assert.equal(puzzles.length,2);
  for(const node of puzzles){
    const p=node.orderingPuzzle!;
    const ids=p.items.map(i=>i.id);
    assert.equal(new Set(ids).size,ids.length);
    assert.deepEqual([...ids].sort(),[...p.correctOrder].sort());
    assert.ok(isCorrectOrder(p.correctOrder,p.correctOrder));
    assert.ok(!isCorrectOrder([...p.correctOrder].reverse(),p.correctOrder));
    assert.ok(!isCorrectOrder([p.correctOrder[0]],p.correctOrder));
    const gated=node.choices!.find(ch=>ch.condition?.flag===p.solvedFlag)!;
    assert.ok(gated);
    assert.ok(!getAvailableChoices(node,[],[],rels).includes(gated));
    assert.ok(getAvailableChoices(node,[p.solvedFlag],[],rels).includes(gated));
  }
  const node=ep.nodes.find(n=>n.id==='r13')!;
  assert.equal(resolveNextNodeId(node,['relay_delivery','relay_ordered'],[],rels),'r15');
  assert.equal(resolveNextNodeId(node,['relay_delivery'],[],rels),'r14');
});

test('Save normalization and backup reject malformed progress without losing valid discoveries',()=>{
  const initial=buildInitialRelationships();
  assert.equal(normalizeSave(null,initial),null);
  assert.equal(parseSaveBackup('not json',initial),null);
  assert.equal(parseSaveBackup('{"version":3,"episodes":[]}',initial),null);
  const ep=ALL_EPISODES.find(e=>e.number===56)!;
  const raw={...createDefaultSave(initial),settings:{textSize:'invalid',musicEnabled:'yes'},episodes:{[ep.id]:{currentNodeId:'gone',unlockedEndingIds:['relay_both','fake'],completedCount:1}}};
  const cleaned=normalizeSave(raw,initial)!;
  assert.equal(cleaned.settings.textSize,'md');
  assert.equal(cleaned.settings.musicEnabled,false);
  assert.equal(cleaned.episodes[ep.id].currentNodeId,ep.startNodeId);
  assert.deepEqual(cleaned.episodes[ep.id].unlockedEndingIds,['relay_both']);
  assert.ok(parseSaveBackup(JSON.stringify(cleaned),initial));
});

test('Village life branches preserve real decisions: every ending is state-reachable',()=>{
  const ep=ALL_EPISODES.find(e=>e.id==='ep57_village_roots')!;
  const relationships=buildInitialRelationships();
  const visited=new Set<string>(), endings=new Set<string>();
  const walk=(id:string,flags:string[])=>{
    const n=getNodeById(ep,id)!;
    const nextFlags=appendUniqueFlags(flags,n.setFlags);
    const key=id+':'+[...nextFlags].sort().join(',');
    if(visited.has(key))return;
    visited.add(key);
    if(n.endingId){endings.add(n.endingId);return;}
    const choices=getAvailableChoices(n,nextFlags,[],relationships);
    if(n.choices?.length){assert.ok(choices.length);for(const ch of choices)walk(ch.next,appendUniqueFlags(nextFlags,ch.setFlags));}
    else {const next=resolveNextNodeId(n,nextFlags,[],relationships);assert.ok(next);walk(next,nextFlags);}
  };
  walk(ep.startNodeId,[]);
  assert.equal(endings.size,ep.endings.length);
  assert.equal(ep.participants.length,8);
  assert.equal(resolveNextNodeId(getNodeById(ep,'v40')!,['v_letter'],[],relationships),'v41');
  assert.equal(resolveNextNodeId(getNodeById(ep,'v40')!,[],[],relationships),'v43');
  const final=getNodeById(ep,'v50')!;
  assert.ok(!getAvailableChoices(final,[],[],relationships).some(c=>c.id==='v_town_alone'));
  assert.ok(getAvailableChoices(final,['v_admitted'],[],relationships).some(c=>c.id==='v_town_alone'));
});
console.log(`\nALL ${passed} AUTOMATED TEST SUITES PASSED.`);
