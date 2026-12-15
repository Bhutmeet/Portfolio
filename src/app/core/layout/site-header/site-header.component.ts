import { Component, ElementRef, inject, viewChild } from '@angular/core';

import { SECTION_LINKS } from '../../site/site-info';
import { Theme, ThemeChoice } from '../../theme/theme.service';
import { Viewport } from '../../viewport/viewport.service';
import { SiteMenu } from '../site-menu/site-menu.component';

@Component({
  imports: [SiteMenu],
  selector: 'app-site-header',
  templateUrl: './site-header.component.html',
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

  private readonly themeMenu = viewChild.required<ElementRef<HTMLElement>>('themeMenu');
  protected readonly themeOptions: readonly { value: ThemeChoice; label: string; icon: string }[] =
    [
      { value: 'light', label: 'Light', icon: '[--icon:url(/icons/sun.svg)]' },
      { value: 'dark', label: 'Dark', icon: '[--icon:url(/icons/moon.svg)]' },
      { value: 'system', label: 'System', icon: '[--icon:url(/icons/monitor.svg)]' },
    ];

  protected choose(choice: ThemeChoice): void {
    this.theme.choose(choice);
    this.themeMenu().nativeElement.hidePopover();
  }
}
