import { describe, expect, it } from 'vitest';
import type { MenuNode } from '../models/menu-node.model';
import { findActive } from './find-active';

const node = (id: string, route: string | null, children: MenuNode[] = []): MenuNode => ({
  id,
  label: id,
  route,
  children,
  component: class {},
  inputs: {},
});

describe('findActive', () => {
  const clientes = [node('clientes', '/clientes')];

  it('activa /clientes con /clientes y con /clientes/123', () => {
    expect(findActive(clientes, ['clientes'])?.activeId).toBe('clientes');
    expect(findActive(clientes, ['clientes', '123'])?.activeId).toBe('clientes');
  });

  it('no compara por prefijo de texto: /cliente no coincide con /clientes/123', () => {
    expect(findActive([node('c', '/cliente')], ['clientes', '123'])).toBeNull();
  });

  it('gana la opción más específica', () => {
    const tree = [node('reportes', '/reportes'), node('ventas', '/reportes/ventas')];
    expect(findActive(tree, ['reportes', 'ventas', '2026'])?.activeId).toBe('ventas');
  });

  it('devuelve los ancestorIds en grupos anidados de varios niveles', () => {
    const tree = [node('a', null, [node('b', null, [node('c', '/a/b/c')]), node('d', '/a/d')])];
    expect(findActive(tree, ['a', 'b', 'c'])).toEqual({ activeId: 'c', ancestorIds: ['a', 'b'] });
    expect(findActive(tree, ['a', 'd'])).toEqual({ activeId: 'd', ancestorIds: ['a'] });
  });

  it('devuelve null sin coincidencia', () => {
    expect(findActive(clientes, ['otra'])).toBeNull();
    expect(findActive(clientes, [])).toBeNull();
  });
});
