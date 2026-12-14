import { Component } from '@angular/core';

import { Reveal } from '../../shared/directives/reveal/reveal';
import { MarqueeRow } from './components/marquee-row/marquee-row';
import { DAY_TO_DAY, MARQUEE_BOTTOM, MARQUEE_TOP, STACK_GROUPS } from './stack-data';

/** Stack: two marquee rows of tools, then frontend and backend side by side. */
@Component({
  imports: [MarqueeRow, Reveal],
  selector: 'app-stack',
  templateUrl: './stack.html',
  host: { class: 'block' },
})
export class Stack {
  protected readonly top = MARQUEE_TOP;
  protected readonly bottom = MARQUEE_BOTTOM;
  protected readonly groups = STACK_GROUPS;
  protected readonly dayToDay = DAY_TO_DAY;
}
