import { Service } from '@angular/core';
import type { MenuNode } from '../models/menu-node.model';
import type { GroupItemConfig } from '../models/nav-item.model';
import type { NavItemHandler } from '../ports/nav-item-handler.port';
import { GroupNodeComponent } from './group-node.component';

@Service({ autoProvided: false })
export class GroupHandler implements NavItemHandler<GroupItemConfig> {
  readonly kind = 'group';

  validate(): readonly string[] {
    return [];
  }

  toMenuNode(item: GroupItemConfig, children: readonly MenuNode[]): MenuNode {
    const inputs: Record<string, unknown> = { icon: item.icon };
    const node: MenuNode = {
      id: item.id,
      label: item.label,
      route: null,
      children,
      component: GroupNodeComponent,
      inputs,
    };
    inputs['node'] = node;
    return node;
  }
}
