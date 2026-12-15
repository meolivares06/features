import type { NavItemConfig } from './core/navigation/models/nav-item.model';

export const navConfig = [
  { id: 'inicio', label: 'Inicio', order: 1, kind: 'page', route: '/inicio' },
  { id: 'clientes', label: 'Clientes', order: 2, kind: 'page', route: '/clientes' },
] as const satisfies readonly NavItemConfig[];
