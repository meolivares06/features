import { inject, Service } from '@angular/core';
import { Title } from '@angular/platform-browser';
import type { DocumentTitle } from '../ports/document-title.port';

@Service({ autoProvided: false })
export class AngularDocumentTitle implements DocumentTitle {
  private readonly title = inject(Title);

  set(label: string): void {
    this.title.setTitle(label);
  }
}
