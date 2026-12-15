import { Component, ElementRef, viewChild } from '@angular/core';

import { Shape, ShapeKind } from '../../../shared/components/shape/shape.component';

interface MenuTile {
  href: string;
  label: string;
  note: string;
  shape: ShapeKind;
  shapeColor: string;
  background: string;
  /** Solid yellow with dark text in both themes. */
  solid?: boolean;
}

const tint = (color: string, amount: number) =>
  `color-mix(in srgb, var(--color-${color}) ${amount}%, var(--color-card))`;

/** A native modal <dialog>: the browser handles inertness, focus trapping, Esc and focus return. */
@Component({
  imports: [Shape],
  selector: 'app-site-menu',
  templateUrl: './site-menu.component.html',
})
export class SiteMenu {
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  protected readonly tiles: readonly MenuTile[] = [
    {
      href: '#about',
      label: 'About',
      note: 'Who I am, in short',
      shape: 'star',
      shapeColor: 'var(--color-lilac)',
      background: tint('lilac', 30),
    },
    {
      href: '#projects',
      label: 'Projects',
      note: 'Side projects and experiments',
      shape: 'pill',
      shapeColor: 'var(--color-yellow)',
      background: tint('yellow', 26),
    },
    {
      href: '#stack',
      label: 'Stack',
      note: 'Angular, Node.js and the rest',
      shape: 'triangle',
      shapeColor: 'var(--color-teal)',
      background: tint('teal', 28),
    },
    {
      href: '#experience',
      label: 'Experience',
      note: 'Snapfix, Seaflux, Tridhya',
      shape: 'diamond',
      shapeColor: 'var(--color-coral)',
      background: tint('coral', 26),
    },
    {
      href: '#contact',
      label: 'Contact',
      note: 'Say hello in one sentence',
      shape: 'pill',
      shapeColor: 'var(--color-night)',
      background: 'var(--color-yellow)',
      solid: true,
    },
  ];

  open(): void {
    this.dialog().nativeElement.showModal();
  }

  protected close(): void {
    this.dialog().nativeElement.close();
  }
}
