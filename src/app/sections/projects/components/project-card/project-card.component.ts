import { NgOptimizedImage } from '@angular/common';
import { Component, computed, input } from '@angular/core';

import { Project, ProjectShape } from '../../project.model';

const SHAPES: Record<ProjectShape, string> = {
  circle: 'size-30 rounded-full',
  pill: 'h-19 w-42.5 rounded-full',
  diamond: 'size-25 rounded-[18px] transform-[rotate(45deg)]',
  square: 'size-27.5 rounded-[26px]',
};

@Component({
  imports: [NgOptimizedImage],
  selector: 'app-project-card',
  templateUrl: './project-card.component.html',
  host: { class: 'contents' },
})
export class ProjectCard {
  readonly project = input.required<Project>();
  readonly num = input.required<string>();

  protected readonly shape = computed(() => SHAPES[this.project().shape]);
}
