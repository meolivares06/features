import { describe, expect, it } from 'vitest';
import type { NavItemConfig, PageItemConfig } from '../models/nav-item.model';
import type { NavItemHandler } from '../ports/nav-item-handler.port';
import type { NavRegistry } from '../ports/nav-registry.port';
import { buildMenu } from './build-menu';

const pageHandler: NavItemHandler<PageItemConfig> = {
  kind: 'page',
  validate: () => [],
  toMenuNode: (item, children) => ({
    id: item.id,
    label: `handler:${item.label}`,
    route: item.route,
    children,
    component: class {},
    inputs: {},
  }),
};
const registry: NavRegistry = {
  resolve: (kind) => (kind === 'page' ? (pageHandler as NavItemHandler) : undefined),
};
const page = (id: string, order: number): NavItemConfig => ({
  id,
  label: id,
  order,
  kind: 'page',
  route: `/${id}`,
});

describe('buildMenu', () => {
  it('ordena por order y respeta el orden de aparición en empates', () => {
    const { tree, issues } = buildMenu([page('c', 2), page('a', 1), page('b', 2)], registry);

    expect(tree.map((n) => n.id)).toEqual(['a', 'c', 'b']);
    expect(issues).toEqual([]);
  });

  it('construye los nodos con el handler resuelto del registry', () => {
    const { tree } = buildMenu([page('a', 1)], registry);

    expect(tree[0]?.label).toBe('handler:a');
    expect(tree[0]?.route).toBe('/a');
  });
});
