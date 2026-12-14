import { Component, inject } from '@angular/core';

import { SECTION_LINKS } from '../../site/site-info';
import { Theme } from '../../theme/theme';
import { Viewport } from '../../viewport/viewport';
import { SiteMenu } from '../site-menu/site-menu';

@Component({
  imports: [SiteMenu],
  selector: 'app-site-header',
  templateUrl: './site-header.html',
  host: {
    class:
      'group sticky top-3 z-20 mx-auto block h-(--header-h) max-w-page px-[clamp(12px,3vw,40px)]',
    '[class.is-scrolled]': 'viewport.scrolled()',
  },
})
export class SiteHeader {
  protected readonly theme = inject(Theme);
  protected readonly viewport = inject(Viewport);
  protected readonly links = SECTION_LINKS;
}
