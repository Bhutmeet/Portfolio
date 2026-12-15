import { Component } from '@angular/core';

@Component({
  selector: 'app-site-footer',
  host: { class: 'page-wrap block pb-7' },
  template: `
    <footer class="flex flex-wrap justify-between gap-3 px-1 pt-6 text-sm text-ink-2">
      <span>
        Made by Meet Bhut (<span
          class="mx-px icon size-[18px] align-[-3px] [--icon:url(/icons/ghost.svg)]"
          role="img"
          aria-label="ghost"
        ></span
        >) with AI and a little laziness
      </span>
      <span>© 2026</span>
    </footer>
  `,
})
export class SiteFooter {}
