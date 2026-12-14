import { Component, ElementRef, viewChild } from '@angular/core';

import { Shape, ShapeKind } from '../../../shared/components/shape/shape';

interface MenuTile {
  href: string;
  label: string;
  note: string;
  shape: ShapeKind;
  /** Shape colour */
  color: string;
  /** Tile background */
  background: string;
  /** The contact tile is solid yellow with dark text in both themes. */
  solid?: boolean;
}

const tint = (color: string, amount: number) =>
  `color-mix(in srgb, var(--color-${color}) ${amount}%, var(--color-card))`;

/**
 * Full-screen section menu for narrow screens (≤900px), built on a native modal <dialog>:
 * the browser makes the page inert, keeps focus inside, closes on Esc and returns focus
 * to the Menu button.
 */
@Component({
  imports: [Shape],
  selector: 'app-site-menu',
  templateUrl: './site-menu.html',
})
export class SiteMenu {
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  protected readonly tiles: readonly MenuTile[] = [
    {
      href: '#about',
      label: 'About',
      note: 'Who I am, in short',
      shape: 'star',
      color: 'var(--color-lilac)',
      background: tint('lilac', 30),
    },
    {
      href: '#projects',
      label: 'Projects',
      note: 'Side projects and experiments',
      shape: 'pill',
      color: 'var(--color-yellow)',
      background: tint('yellow', 26),
    },
    {
      href: '#stack',
      label: 'Stack',
      note: 'Angular, Node.js and the rest',
      shape: 'triangle',
      color: 'var(--color-teal)',
      background: tint('teal', 28),
    },
    {
      href: '#experience',
      label: 'Experience',
      note: 'Snapfix, Seaflux, Tridhya',
      shape: 'diamond',
      color: 'var(--color-coral)',
      background: tint('coral', 26),
    },
    {
      href: '#contact',
      label: 'Contact',
      note: 'Say hello in one sentence',
      shape: 'pill',
      color: 'var(--color-night)',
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
