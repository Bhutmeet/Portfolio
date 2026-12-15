import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { CursorTrail } from './core/layout/cursor-trail/cursor-trail.component';
import { IntroLoader } from './core/layout/intro-loader/intro-loader.component';
import { SiteFooter } from './core/layout/site-footer/site-footer.component';
import { SiteHeader } from './core/layout/site-header/site-header.component';

@Component({
  imports: [RouterOutlet, SiteHeader, SiteFooter, CursorTrail, IntroLoader],
  selector: 'app-root',
  templateUrl: './app.component.html',
  // overflow-x-clip here, not on <body>: body overflow is passed to the viewport, where it
  // turns into `hidden` and touch browsers can still pan sideways. clip keeps sticky working.
  host: { class: 'block overflow-x-clip pt-4' },
})
export class App {}
