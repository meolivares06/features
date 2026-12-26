import {
  afterNextRender,
  Component,
  effect,
  type ElementRef,
  inject,
  Injector,
  signal,
  viewChild,
} from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NAV_STORE } from '../ports/nav-store.port';
import { NavMenuComponent } from './nav-menu.component';

@Component({
  selector: 'app-shell',
  imports: [NavMenuComponent, RouterOutlet],
  template: `
    <a class="saltar" href="#contenido" (click)="$event.preventDefault(); enfocarContenido()">
      Saltar al contenido
    </a>
    <button
      type="button"
      class="menu-toggle"
      aria-controls="menu-principal"
      [attr.aria-expanded]="menuAbierto()"
      (click)="menuAbierto.set(!menuAbierto())"
    >
      Menú
    </button>
    <nav id="menu-principal" aria-label="Principal" [class.abierto]="menuAbierto()">
      <app-nav-menu [nodes]="store.tree()" />
    </nav>
    <main id="contenido" tabindex="-1" #contenido>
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
  protected readonly menuAbierto = signal(false);
  private readonly contenido = viewChild.required<ElementRef<HTMLElement>>('contenido');
  private readonly injector = inject(Injector);
  private previo: string | null | undefined;

  constructor() {
    effect(() => {
      const id = this.store.activeId();
      if (this.previo !== undefined && id !== this.previo) {
        this.menuAbierto.set(false);
        afterNextRender(() => this.enfocarContenido(), { injector: this.injector });
      }
      this.previo = id;
    });
  }

  protected enfocarContenido(): void {
    this.contenido().nativeElement.focus();
  }
}
