import { Component } from '@angular/core';

import { About } from '../about/about';
import { Contact } from '../contact/contact';
import { Experience } from '../experience/experience';
import { Hero } from '../hero/hero';
import { Projects } from '../projects/projects';
import { Stack } from '../stack/stack';

/**
 * The one page. Hero and About hydrate straight away (the About chips start in the hero).
 * Everything is prerendered; the deferred sections hydrate later:
 * - Projects and Experience on idle, because they measure and pin, and hydrating them as
 *   they scroll in would make the page jump;
 * - Contact on idle too, so the note is live before anyone can start typing in it;
 * - Stack when it comes into view (its only script pauses the marquee off screen).
 */
@Component({
  imports: [Hero, About, Stack, Projects, Experience, Contact],
  selector: 'app-home',
  templateUrl: './home.html',
})
export class Home {}
