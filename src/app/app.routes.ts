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
    path: '**',
    loadComponent: () => import('./demo/not-found.page').then((m) => m.NotFoundPage),
  },
];
