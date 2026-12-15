import { Component } from '@angular/core';

import { SITE } from '../../core/site/site-info';
import { Shape } from '../../shared/components/shape/shape.component';
import { Reveal } from '../../shared/directives/reveal/reveal.directive';
import { ContactNote } from './components/contact-note/contact-note.component';
import { LocalClock } from './components/local-clock/local-clock.component';

@Component({
  imports: [ContactNote, LocalClock, Reveal, Shape],
  selector: 'app-contact',
  templateUrl: './contact.component.html',
  host: { class: 'block' },
})
export class Contact {
  protected readonly site = SITE;
}
