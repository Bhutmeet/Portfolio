import { Component, computed, inject, signal } from '@angular/core';
import { form, FormField, maxLength, submit, validate } from '@angular/forms/signals';

import { SITE } from '../../../../core/site/site-info';
import { ContactApi } from '../../contact-api.service';
import {
  buildMailto,
  isEmailValid,
  isNameValid,
  Note,
  NOTE_LIMITS,
  noteError,
  TOPICS,
} from './note-rules';

type SendState = 'idle' | 'sending' | 'sent' | 'rate-limited' | 'failed';

const EMPTY_NOTE: Note = { name: '', email: '', topic: TOPICS[0], message: '', company: '' };

/** Errors appear only after a send attempt. If sending fails, the email app is the fallback. */
@Component({
  imports: [FormField],
  selector: 'app-contact-note',
  styleUrl: './contact-note.component.css',
  templateUrl: './contact-note.component.html',
  host: { class: 'block min-w-0 flex-[1.4_1_460px]' },
})
export class ContactNote {
  private readonly api = inject(ContactApi);

  protected readonly topics = TOPICS.map((value) => ({
    value,
    label: value.charAt(0).toUpperCase() + value.slice(1),
  }));

  protected readonly model = signal<Note>(EMPTY_NOTE);

  protected readonly note = form(this.model, (p) => {
    validate(p.name, ({ value }) => (isNameValid(value()) ? undefined : { kind: 'name' }));
    validate(p.email, ({ value }) => (isEmailValid(value()) ? undefined : { kind: 'email' }));
    // Same limits as the server; they also set the native maxlength, so typing stops there
    maxLength(p.name, NOTE_LIMITS.name);
    maxLength(p.email, NOTE_LIMITS.email);
    maxLength(p.message, NOTE_LIMITS.message);
  });

  private readonly triedToSend = signal(false);
  protected readonly state = signal<SendState>('idle');
  private readonly sentFrom = signal('');

  protected readonly nameBad = computed(() => this.triedToSend() && this.note.name().invalid());
  protected readonly emailBad = computed(() => this.triedToSend() && this.note.email().invalid());
  protected readonly error = computed(() => noteError(this.nameBad(), this.emailBad()));
  protected readonly sending = computed(() => this.state() === 'sending');
  protected readonly status = computed(() => {
    switch (this.state()) {
      case 'sending':
        return 'Sending your note…';
      case 'sent':
        return `Sent. I'll reply to ${this.sentFrom()} soon.`;
      case 'rate-limited':
        return 'That is a lot of notes in a short time. Try again in a few minutes, or';
      case 'failed':
        return 'Something went wrong on my side and the note did not send. You can';
      default:
        return 'Comes straight to my inbox.';
    }
  });
  protected readonly mailto = computed(() =>
    this.state() === 'failed' || this.state() === 'rate-limited'
      ? buildMailto(SITE.email, this.model())
      : null,
  );

  protected send(event: Event): void {
    event.preventDefault();
    if (this.sending()) return;
    this.triedToSend.set(true);
    void submit(this.note, {
      action: async () => {
        this.state.set('sending');
        const note = this.model();
        const outcome = await this.api.send(note);
        if (outcome === 'sent') {
          this.sentFrom.set(note.email.trim());
          this.model.set(EMPTY_NOTE);
          this.triedToSend.set(false);
        }
        this.state.set(outcome);
      },
      onInvalid: () => {
        const first = this.note.name().invalid() ? this.note.name : this.note.email;
        first().focusBoundControl();
      },
    });
  }
}
