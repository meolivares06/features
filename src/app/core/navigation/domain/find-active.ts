import type { MenuNode } from '../models/menu-node.model';

export interface ActiveMatch {
  readonly activeId: string;
  readonly ancestorIds: readonly string[];
}

type Candidate = ActiveMatch & { readonly length: number };

function best(
  nodes: readonly MenuNode[],
  segments: readonly string[],
  ancestorIds: readonly string[],
): Candidate | null {
  let found: Candidate | null = null;
  for (const node of nodes) {
    const route = node.route?.split('/').filter(Boolean) ?? [];
    const matches = route.length > 0 && route.every((s, i) => s === segments[i]);
    const candidates: (Candidate | null)[] = [
      found,
      matches ? { activeId: node.id, ancestorIds, length: route.length } : null,
      best(node.children, segments, [...ancestorIds, node.id]),
    ];
    for (const c of candidates) if (c && c.length > (found?.length ?? 0)) found = c;
  }
  return found;
}

/** Coincidencia por segmentos completos; gana la ruta con más segmentos. */
export function findActive(
  tree: readonly MenuNode[],
  segments: readonly string[],
): ActiveMatch | null {
  const match = best(tree, segments, []);
  return match && { activeId: match.activeId, ancestorIds: match.ancestorIds };
}
