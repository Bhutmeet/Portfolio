export interface Chapter {
  num: string;
  title: string;
  /** Trusted HTML, rendered with [innerHTML]. */
  lead: string;
  /** Trusted HTML, rendered with [innerHTML]. */
  more?: string;
  /** Photo backdrop */
  color: string;
  /** Mixed with ink so it passes contrast in both themes. */
  numColor: string;
}
