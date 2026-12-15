import { Service } from '@angular/core';
import type { MenuNode } from '../models/menu-node.model';
import type { PageItemConfig } from '../models/nav-item.model';
import type { NavItemHandler } from '../ports/nav-item-handler.port';
import { PageNodeComponent } from './page-node.component';

@Service({ autoProvided: false })
export class PageHandler implements NavItemHandler<PageItemConfig> {
  readonly kind = 'page';

  validate(): readonly string[] {
    return [];
  }

  toMenuNode(item: PageItemConfig): MenuNode {
    const inputs: Record<string, unknown> = { icon: item.icon };
    const node: MenuNode = {
      id: item.id,
      label: item.label,
      route: item.route,
      children: [],
      component: PageNodeComponent,
      inputs,
    };
    inputs['node'] = node;
    return node;
  }
}
