import { Component, computed, inject, input } from '@angular/core';
import type { MenuNode } from '../models/menu-node.model';
import { NAV_STORE } from '../ports/nav-store.port';

@Component({
  selector: 'app-page-node',
  template: `
    <a
      [href]="node().route"
      [attr.aria-current]="active() ? 'page' : null"
      (click)="onClick($event)"
    >
      @if (icon()) {
        <span aria-hidden="true">{{ icon() }}</span>
      }
      {{ node().label }}
    </a>
  `,
})
export class PageNodeComponent {
  private readonly store = inject(NAV_STORE);

  readonly node = input.required<MenuNode>();
  readonly icon = input<string>();
  protected readonly active = computed(() => this.store.activeId() === this.node().id);

  protected onClick(event: MouseEvent): void {
    // clic con modificadores (nueva pestaña) conserva el comportamiento nativo
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) {
      return;
    }
    event.preventDefault();
    this.store.open(this.node());
  }
}
