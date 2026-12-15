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

  it('devuelve null sin coincidencia', () => {
    expect(findActive(clientes, ['otra'])).toBeNull();
    expect(findActive(clientes, [])).toBeNull();
  });
});
