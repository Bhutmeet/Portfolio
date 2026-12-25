/** One title held at a company. */
export interface Position {
  role: string;
  dates: string;
  color: string;
  points: string[];
}

export interface Employer {
  company: string;
  /** Marker corner radius: circle, square or pill. */
  markerRadius: string;
  /** Newest first. */
  positions: Position[];
}
