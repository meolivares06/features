export interface ConfigIssue {
  readonly itemId: string;
  /** 'unknown-kind' | 'duplicate-id' | 'empty-group' o un código propio de un handler. */
  readonly problem: string;
  readonly message: string;
}
