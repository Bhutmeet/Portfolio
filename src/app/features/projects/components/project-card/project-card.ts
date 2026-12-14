import { NgOptimizedImage } from '@angular/common';
import { Component, computed, input } from '@angular/core';

import { Project, ProjectShape } from '../../project.model';

const SHAPES: Record<ProjectShape, string> = {
  circle: 'size-[120px] rounded-full',
  pill: 'h-[76px] w-[170px] rounded-full',
  diamond: 'size-[100px] rounded-[18px] [transform:rotate(45deg)]',
  square: 'size-[110px] rounded-[26px]',
};

/** One side-project card: number, status, screenshot (or a shape), summary, tags and links. */
@Component({
  imports: [NgOptimizedImage],
  selector: 'app-project-card',
  templateUrl: './project-card.html',
  host: { class: 'contents' },
})
export class ProjectCard {
  readonly project = input.required<Project>();
  readonly num = input.required<string>();

  protected readonly shape = computed(() => SHAPES[this.project().shape]);
}
