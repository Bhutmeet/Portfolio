export type ProjectShape = 'circle' | 'pill' | 'diamond' | 'square';

export interface Project {
  name: string;
  year: string;
  status: string;
  summary: string;
  tags: string[];
  /** Leave '' when there is no live site. */
  live: string;
  /** Leave '' when there is no public code. */
  code: string;
  /** Leave '' to show the shape instead of a screenshot. */
  image: string;
  imageAlt: string;
  color: string;
  shape: ProjectShape;
}
