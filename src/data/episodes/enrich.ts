import { DialogueNode, Episode } from '../../engine/types';

export interface EpisodeExpansion {
  episodeId: string;
  newStartNodeId: string;
  nodes: DialogueNode[];
  estimatedMinutes?: number;
}

export function applyEpisodeExpansions(
  episodes: Episode[],
  expansions: EpisodeExpansion[]
): Episode[] {
  const byId = new Map(expansions.map((e) => [e.episodeId, e]));
  return episodes.map((ep) => {
    const exp = byId.get(ep.id);
    if (!exp) return ep;
    return {
      ...ep,
      startNodeId: exp.newStartNodeId,
      estimatedMinutes: exp.estimatedMinutes ?? Math.max(ep.estimatedMinutes, 6),
      nodes: [...exp.nodes, ...ep.nodes],
    };
  });
}
