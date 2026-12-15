import { NgComponentOutlet } from '@angular/common';
import { Component, input } from '@angular/core';
import type { MenuNode } from '../models/menu-node.model';

@Component({
  selector: 'app-nav-menu',
  imports: [NgComponentOutlet],
  template: `
    <ul>
      @for (node of nodes(); track node.id) {
        <li>
          <ng-container
            [ngComponentOutlet]="node.component"
            [ngComponentOutletInputs]="node.inputs"
          />
        </li>
      }
    </ul>
  `,
  styleUrl: './nav-menu.component.scss',
})
export class NavMenuComponent {
  readonly nodes = input.required<readonly MenuNode[]>();
}
