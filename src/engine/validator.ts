import { Condition, Episode, ValidationIssue } from './types';

const VALID_STATS = new Set(['trust', 'friendship', 'respect', 'suspicion', 'romance']);

function validateCondition(
  episodeId: string,
  nodeId: string,
  cond: Condition | undefined,
  issues: ValidationIssue[]
) {
  if (!cond) return;
  if (cond.minRel && !VALID_STATS.has(cond.minRel.stat)) {
    issues.push({
      episodeId,
      severity: 'error',
      code: 'INVALID_CONDITION',
      nodeId,
      message: `Invalid minRel stat "${cond.minRel.stat}" in node "${nodeId}".`,
    });
  }
  if (cond.maxRel && !VALID_STATS.has(cond.maxRel.stat)) {
    issues.push({
      episodeId,
      severity: 'error',
      code: 'INVALID_CONDITION',
      nodeId,
      message: `Invalid maxRel stat "${cond.maxRel.stat}" in node "${nodeId}".`,
    });
  }
}

export function validateEpisode(
  episode: Episode,
  validCharacterIds: Set<string>
): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const nodeMap = new Map<string, (typeof episode.nodes)[number]>();
  const endingIds = new Set<string>();

  // Duplicate ending IDs
  for (const ending of episode.endings) {
    if (endingIds.has(ending.id)) {
      issues.push({
        episodeId: episode.id,
        severity: 'error',
        code: 'DUPLICATE_ENDING_ID',
        message: `Duplicate ending ID "${ending.id}".`,
      });
    }
    endingIds.add(ending.id);
    if (!validCharacterIds.has(ending.speaker) && ending.speaker !== 'system') {
      issues.push({
        episodeId: episode.id,
        severity: 'warning',
        code: 'MISSING_CHARACTER',
        message: `Ending "${ending.id}" references unknown character "${ending.speaker}".`,
      });
    }
  }

  // Duplicate node IDs + node-level checks
  for (const node of episode.nodes) {
    if (nodeMap.has(node.id)) {
      issues.push({
        episodeId: episode.id,
        severity: 'error',
        code: 'DUPLICATE_NODE_ID',
        nodeId: node.id,
        message: `Duplicate node ID "${node.id}".`,
      });
    }
    nodeMap.set(node.id, node);

    if (
      node.speaker !== 'player' &&
      node.speaker !== 'system' &&
      !validCharacterIds.has(node.speaker)
    ) {
      issues.push({
        episodeId: episode.id,
        severity: 'error',
        code: 'MISSING_CHARACTER',
        nodeId: node.id,
        message: `Node "${node.id}" references missing character "${node.speaker}".`,
      });
    }

    validateCondition(episode.id, node.id, node.condition, issues);
    if (node.conditionalNext) {
      for (const cn of node.conditionalNext) {
        validateCondition(episode.id, node.id, cn.condition, issues);
      }
    }

    if (node.choices) {
      const seenChoiceIds = new Set<string>();
      for (const choice of node.choices) {
        if (seenChoiceIds.has(choice.id)) {
          issues.push({
            episodeId: episode.id,
            severity: 'error',
            code: 'DUPLICATE_CHOICE_ID',
            nodeId: node.id,
            message: `Duplicate choice ID "${choice.id}" in node "${node.id}".`,
          });
        }
        seenChoiceIds.add(choice.id);
        validateCondition(episode.id, node.id, choice.condition, issues);
      }
    }

    if (node.endingId && !endingIds.has(node.endingId)) {
      issues.push({
        episodeId: episode.id,
        severity: 'error',
        code: 'MISSING_ENDING',
        nodeId: node.id,
        message: `Node "${node.id}" references missing ending "${node.endingId}".`,
      });
    }
  }

  // Start node exists
  if (!nodeMap.has(episode.startNodeId)) {
    issues.push({
      episodeId: episode.id,
      severity: 'error',
      code: 'MISSING_START_NODE',
      message: `Start node "${episode.startNodeId}" does not exist.`,
    });
    return issues;
  }

  // Collect edges & verify links
  const getOutgoing = (node: (typeof episode.nodes)[number]): string[] => {
    const out: string[] = [];
    if (node.next) out.push(node.next);
    if (node.conditionalNext) {
      for (const cn of node.conditionalNext) out.push(cn.next);
    }
    if (node.choices) {
      for (const ch of node.choices) out.push(ch.next);
    }
    return out;
  };

  for (const node of episode.nodes) {
    const outgoing = getOutgoing(node);
    for (const target of outgoing) {
      if (!nodeMap.has(target)) {
        issues.push({
          episodeId: episode.id,
          severity: 'error',
          code: 'BROKEN_LINK',
          nodeId: node.id,
          message: `Node "${node.id}" links to missing target node "${target}".`,
        });
      }
    }
    if (!node.endingId && outgoing.length === 0) {
      issues.push({
        episodeId: episode.id,
        severity: 'error',
        code: 'DEAD_END',
        nodeId: node.id,
        message: `Node "${node.id}" has no outgoing link and no endingId.`,
      });
    }
  }

  // BFS reachability from startNodeId
  const reachable = new Set<string>();
  const queue: string[] = [episode.startNodeId];
  reachable.add(episode.startNodeId);
  while (queue.length > 0) {
    const id = queue.shift()!;
    const node = nodeMap.get(id);
    if (!node) continue;
    for (const target of getOutgoing(node)) {
      if (nodeMap.has(target) && !reachable.has(target)) {
        reachable.add(target);
        queue.push(target);
      }
    }
  }

  for (const node of episode.nodes) {
    if (!reachable.has(node.id)) {
      issues.push({
        episodeId: episode.id,
        severity: 'warning',
        code: 'UNREACHABLE_NODE',
        nodeId: node.id,
        message: `Node "${node.id}" is unreachable from startNodeId.`,
      });
    }
  }

  const reachableEndings = new Set<string>();
  for (const id of reachable) {
    const node = nodeMap.get(id);
    if (node?.endingId) reachableEndings.add(node.endingId);
  }
  for (const ending of episode.endings) {
    if (!reachableEndings.has(ending.id)) {
      issues.push({
        episodeId: episode.id,
        severity: 'error',
        code: 'UNREACHABLE_ENDING',
        message: `Ending "${ending.id}" is not reachable from startNodeId.`,
      });
    }
  }

  // DFS cycle detection for accidental infinite loops
  const visiting = new Set<string>();
  const visited = new Set<string>();
  const dfs = (id: string) => {
    visiting.add(id);
    const node = nodeMap.get(id);
    if (node) {
      for (const target of getOutgoing(node)) {
        if (!nodeMap.has(target)) continue;
        if (visiting.has(target)) {
          issues.push({
            episodeId: episode.id,
            severity: 'error',
            code: 'POSSIBLE_LOOP',
            nodeId: id,
            message: `Cycle detected: "${id}" -> "${target}".`,
          });
        } else if (!visited.has(target)) {
          dfs(target);
        }
      }
    }
    visiting.delete(id);
    visited.add(id);
  };
  dfs(episode.startNodeId);

  return issues;
}

export function validateAllEpisodes(
  episodes: Episode[],
  validCharacterIds: Set<string>
): { valid: boolean; errors: ValidationIssue[]; warnings: ValidationIssue[] } {
  const allIssues: ValidationIssue[] = [];
  const seenEpIds = new Set<string>();

  for (const ep of episodes) {
    if (seenEpIds.has(ep.id)) {
      allIssues.push({
        episodeId: ep.id,
        severity: 'error',
        code: 'DUPLICATE_NODE_ID',
        message: `Duplicate episode ID "${ep.id}".`,
      });
    }
    seenEpIds.add(ep.id);
    allIssues.push(...validateEpisode(ep, validCharacterIds));
  }

  const errors = allIssues.filter((i) => i.severity === 'error');
  const warnings = allIssues.filter((i) => i.severity === 'warning');
  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}
