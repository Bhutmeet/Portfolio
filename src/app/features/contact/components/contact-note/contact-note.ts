import { DOCUMENT } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { form, FormField, maxLength, submit, validate } from '@angular/forms/signals';

import { SITE } from '../../../../core/site/site-info';
import { buildMailto, isEmailValid, isNameValid, Note, noteError, TOPICS } from './note-rules';

/**
 * "Drop me a note": a fill-in-the-blanks sentence. Errors appear only after a send attempt;
 * a valid note opens the visitor's email app with everything filled in.
 */
@Component({
  imports: [FormField],
  selector: 'app-contact-note',
  styleUrl: './contact-note.css',
  templateUrl: './contact-note.html',
  host: { class: 'block min-w-0 flex-[1.4_1_460px]' },
})
export class ContactNote {
  private readonly doc = inject(DOCUMENT);

  protected readonly topics = TOPICS.map((value) => ({
    value,
    label: value.charAt(0).toUpperCase() + value.slice(1),
  }));

  protected readonly model = signal<Note>({
    name: '',
    email: '',
    topic: TOPICS[0],
    message: '',
    company: '',
  });

  protected readonly note = form(this.model, (p) => {
    validate(p.name, ({ value }) => (isNameValid(value()) ? undefined : { kind: 'name' }));
    validate(p.email, ({ value }) => (isEmailValid(value()) ? undefined : { kind: 'email' }));
    maxLength(p.message, 2000);
  });

  /** The visitor has tried to send at least once. */
  private readonly tried = signal(false);
  protected readonly sent = signal(false);

  protected readonly nameBad = computed(() => this.tried() && this.note.name().invalid());
  protected readonly emailBad = computed(() => this.tried() && this.note.email().invalid());
  protected readonly error = computed(() => noteError(this.nameBad(), this.emailBad()));
  protected readonly status = computed(() =>
    this.sent()
      ? `Your email app should open with this note ready to send. If it did not, write to ${SITE.email}.`
      : 'Opens your email app with the note filled in.',
  );

  protected send(event: Event): void {
    event.preventDefault();
    this.tried.set(true);
    void submit(this.note, {
      action: async () => {
        this.sent.set(true);
        this.doc.location.href = buildMailto(SITE.email, this.model());
      },
      onInvalid: () => {
        const first = this.note.name().invalid() ? this.note.name : this.note.email;
        first().focusBoundControl();
      },
    });
  }
}
