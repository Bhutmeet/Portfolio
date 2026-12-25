import { Component } from '@angular/core';

@Component({
  selector: 'app-site-footer',
  host: { class: 'page-wrap block pb-7' },
  template: `
    <footer class="flex flex-wrap justify-between gap-3 px-1 pt-6 text-sm text-ink-2">
      <span>Built by Meet Bhut, with curiosity and a little AI.</span>
      <span>© 2026</span>
    </footer>
  `,
})
export class SiteFooter {}
