/** Inline text with the few bits of emphasis the copy needs. */
export type TextPart = string | { em: string } | { nowrap: string };

export interface Chapter {
  num: string;
  title: string;
  /** First paragraph (full ink). */
  lead: readonly TextPart[];
  /** Second paragraph (muted ink). */
  more: readonly TextPart[];
  /** Colour of the photo backdrop for this chapter. */
  color: string;
  /** Colour of the chapter number: the chapter colour mixed with ink so it passes contrast in both themes. */
  numColor: string;
}
