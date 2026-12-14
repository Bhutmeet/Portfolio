import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import type { Note } from './components/contact-note/note-rules';

export type SendOutcome = 'sent' | 'rate-limited' | 'failed';

/** Hands a note to the site's own `/api/contact`, which mails it to Meet. */
@Service()
export class ContactApi {
  private readonly http = inject(HttpClient);

  async send(note: Note): Promise<SendOutcome> {
    try {
      await firstValueFrom(this.http.post('/api/contact', note));
      return 'sent';
    } catch (err) {
      return err instanceof HttpErrorResponse && err.status === 429 ? 'rate-limited' : 'failed';
    }
  }
}
