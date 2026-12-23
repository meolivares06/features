import { type Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'inicio' },
  { path: 'inicio', loadComponent: () => import('./demo/inicio.page').then((m) => m.InicioPage) },
  {
    path: 'clientes',
    loadComponent: () => import('./demo/clientes.page').then((m) => m.ClientesPage),
  },
  {
    path: 'clientes/:id',
    loadComponent: () => import('./demo/cliente-detalle.page').then((m) => m.ClienteDetallePage),
  },
  {
    path: 'reportes/ventas',
    loadComponent: () => import('./demo/ventas.page').then((m) => m.VentasPage),
  },
  {
    path: 'reportes/stock',
    loadComponent: () => import('./demo/stock.page').then((m) => m.StockPage),
  },
  {
    path: '**',
    loadComponent: () => import('./demo/not-found.page').then((m) => m.NotFoundPage),
  },
];
