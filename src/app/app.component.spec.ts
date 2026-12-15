import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { App } from './app.component';

describe('App shell', () => {
  let root: HTMLElement;

  beforeEach(async () => {
    TestBed.configureTestingModule({ imports: [App], providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    root = fixture.nativeElement as HTMLElement;
  });

  it('starts with a skip link that targets the main landmark', () => {
    const skip = root.querySelector('a');
    expect(skip?.getAttribute('href')).toBe('#content');
    expect(root.querySelector('main#content')).not.toBeNull();
  });

  it('renders one header, one section nav and one footer', () => {
    expect(root.querySelectorAll('header')).toHaveLength(1);
    expect(root.querySelectorAll('nav[aria-label="Sections"]')).toHaveLength(1);
    expect(root.querySelectorAll('footer')).toHaveLength(1);
  });

  it('labels the theme button for every choice', () => {
    const text = root.querySelector('header button')?.textContent ?? '';
    for (const choice of ['system', 'light', 'dark']) expect(text).toContain(`Theme: ${choice}`);
  });
});
