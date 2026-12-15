import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NAV_STORE } from '../ports/nav-store.port';
import { NavMenuComponent } from './nav-menu.component';

@Component({
  selector: 'app-shell',
  imports: [NavMenuComponent, RouterOutlet],
  template: `
    <nav aria-label="Principal">
      <app-nav-menu [nodes]="store.tree()" />
    </nav>
    <main id="contenido" tabindex="-1">
      @if (store.status() === 'loading') {
        <p role="status">Cargando…</p>
      } @else if (store.status() === 'error') {
        <div role="alert">
          <p>No se pudo cargar el contenido.</p>
          <button type="button" (click)="store.retry()">Reintentar</button>
        </div>
      }
      <router-outlet />
    </main>
  `,
  styleUrl: './shell.component.scss',
})
export class ShellComponent {
  protected readonly store = inject(NAV_STORE);
}
