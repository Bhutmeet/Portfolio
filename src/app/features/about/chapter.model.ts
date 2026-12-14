import { ShapeKind } from '../../shared/components/shape/shape';

/** Inline text with the few bits of emphasis the copy needs. */
export type TextPart = string | { em: string } | { nowrap: string };

export interface Chapter {
  num: string;
  title: string;
  /** First paragraph (full ink). */
  lead: readonly TextPart[];
  /** Second paragraph (muted ink). */
  more: readonly TextPart[];
  /** Colour of the number, the photo backdrop and the sticker for this chapter. */
  color: string;
  sticker: ShapeKind;
}
