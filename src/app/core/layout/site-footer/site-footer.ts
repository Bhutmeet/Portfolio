import { Component } from '@angular/core';

@Component({
  selector: 'app-site-footer',
  host: { class: 'page-wrap block pb-7' },
  template: `
    <footer class="flex flex-wrap justify-between gap-3 px-1 pt-6 text-sm text-ink-2">
      <span>
        Made by Meet Bhut (<svg
          class="mx-px inline-block align-[-3px]"
          viewBox="0 0 24 24"
          width="18"
          height="18"
          role="img"
          aria-label="ghost"
        >
          <path
            d="M12 2.5c-4.4 0-7.5 3.3-7.5 7.7v10.6c0 .6.7.9 1.1.5l1.6-1.5 1.7 1.6c.3.3.8.3 1.1 0L12 19.8l2 1.6c.3.3.8.3 1.1 0l1.7-1.6 1.6 1.5c.4.4 1.1.1 1.1-.5V10.2c0-4.4-3.1-7.7-7.5-7.7z"
            fill="currentColor"
          />
          <circle cx="9.3" cy="10.3" r="1.5" fill="var(--color-canvas)" />
          <circle cx="14.7" cy="10.3" r="1.5" fill="var(--color-canvas)" /></svg
        >) with AI and a little laziness
      </span>
      <span>© 2026</span>
    </footer>
  `,
})
export class SiteFooter {}
