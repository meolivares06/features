export interface NavItemBase<K extends string> {
  readonly id: string;
  readonly label: string;
  readonly icon?: string;
  readonly order: number;
  readonly kind: K;
}

export interface PageItemConfig extends NavItemBase<'page'> {
  /** Ruta interna absoluta que ya existe en app.routes.ts. */
  readonly route: `/${string}`;
}

export interface GroupItemConfig extends NavItemBase<'group'> {
  readonly children: readonly NavItemConfig[];
}

export type NavItemConfig = PageItemConfig | GroupItemConfig;
