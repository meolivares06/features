import type { NavItemConfig } from './core/navigation/models/nav-item.model';

export const navConfig = [
  { id: 'inicio', label: 'Inicio', order: 1, kind: 'page', route: '/inicio' },
  { id: 'clientes', label: 'Clientes', order: 2, kind: 'page', route: '/clientes' },
  {
    id: 'reportes',
    label: 'Reportes',
    order: 3,
    kind: 'group',
    children: [
      { id: 'ventas', label: 'Ventas', order: 1, kind: 'page', route: '/reportes/ventas' },
      { id: 'stock', label: 'Stock', order: 2, kind: 'page', route: '/reportes/stock' },
    ],
  },
] as const satisfies readonly NavItemConfig[];
