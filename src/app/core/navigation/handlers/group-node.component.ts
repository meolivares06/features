import { Component, computed, inject, input } from '@angular/core';
import type { MenuNode } from '../models/menu-node.model';
import { NAV_STORE } from '../ports/nav-store.port';
import { NavMenuComponent } from '../ui/nav-menu.component';

@Component({
  selector: 'app-group-node',
  imports: [NavMenuComponent],
  template: `
    <button
      type="button"
      [attr.aria-expanded]="expanded()"
      [attr.aria-controls]="panelId()"
      (click)="store.toggle(node().id)"
    >
      @if (icon()) {
        <span aria-hidden="true">{{ icon() }}</span>
      }
      {{ node().label }}
    </button>
    @if (expanded()) {
      <div [id]="panelId()">
        <app-nav-menu [nodes]="node().children" />
      </div>
    }
  `,
})
export class GroupNodeComponent {
  protected readonly store = inject(NAV_STORE);

  readonly node = input.required<MenuNode>();
  readonly icon = input<string>();
  protected readonly expanded = computed(() => this.store.expanded().has(this.node().id));
  protected readonly panelId = computed(() => `nav-group-${this.node().id}`);
}
