import { Component } from '@angular/core';

import { SITE } from '../../core/site/site-info';
import { Shape } from '../../shared/components/shape/shape';
import { Reveal } from '../../shared/directives/reveal/reveal';
import { ContactNote } from './components/contact-note/contact-note';
import { LocalClock } from './components/local-clock/local-clock';

/** Contact: the yellow card with direct links, local time and the note. */
@Component({
  imports: [ContactNote, LocalClock, Reveal, Shape],
  selector: 'app-contact',
  templateUrl: './contact.html',
  host: { class: 'block' },
})
export class Contact {
  protected readonly site = SITE;
}
