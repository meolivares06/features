import type { ConfigIssue } from '../models/config-issue.model';
import type { MenuNode } from '../models/menu-node.model';
import type { NavItemConfig } from '../models/nav-item.model';
import type { NavRegistry } from '../ports/nav-registry.port';

export function buildMenu(
  config: readonly NavItemConfig[],
  registry: NavRegistry,
): { tree: readonly MenuNode[]; issues: readonly ConfigIssue[] } {
  const build = (items: readonly NavItemConfig[]): MenuNode[] =>
    // sort es estable: en empate se conserva el orden de aparición
    [...items]
      .sort((a, b) => a.order - b.order)
      .flatMap((item) => {
        const handler = registry.resolve(item.kind);
        // shortcut: kind desconocido se omite sin reportar, la validación llega en US4
        if (!handler) return [];
        const children = item.kind === 'group' ? build(item.children) : [];
        return [handler.toMenuNode(item, children)];
      });

  return { tree: build(config), issues: [] };
}
