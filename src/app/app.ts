import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { CursorTrail } from './core/layout/cursor-trail/cursor-trail';
import { IntroLoader } from './core/layout/intro-loader/intro-loader';
import { SiteFooter } from './core/layout/site-footer/site-footer';
import { SiteHeader } from './core/layout/site-header/site-header';

@Component({
  imports: [RouterOutlet, SiteHeader, SiteFooter, CursorTrail, IntroLoader],
  selector: 'app-root',
  templateUrl: './app.html',
  host: { class: 'block pt-4' },
})
export class App {}
