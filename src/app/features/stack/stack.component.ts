import { Component } from '@angular/core';

import { Reveal } from '../../shared/directives/reveal/reveal.directive';
import { MarqueeRow } from './components/marquee-row/marquee-row.component';
import { DAY_TO_DAY, MARQUEE_BOTTOM, MARQUEE_TOP, STACK_GROUPS } from './stack-data';

@Component({
  imports: [MarqueeRow, Reveal],
  selector: 'app-stack',
  templateUrl: './stack.component.html',
  host: { class: 'block' },
})
export class Stack {
  protected readonly top = MARQUEE_TOP;
  protected readonly bottom = MARQUEE_BOTTOM;
  protected readonly groups = STACK_GROUPS;
  protected readonly dayToDay = DAY_TO_DAY;
}
