import { TestBed } from '@angular/core/testing';

import { nextOverride, SCHEME_STORAGE_KEY, Theme } from './theme';

describe('nextOverride', () => {
  it('stores dark when the visitor flips a light system to dark', () => {
    expect(nextOverride(false, false)).toBe('dark');
  });

  it('stores light when the visitor flips a dark system to light', () => {
    expect(nextOverride(true, true)).toBe('light');
  });

  it('clears the override when flipping back to the system scheme', () => {
    // System light, override dark on screen, toggle back to light
    expect(nextOverride(true, false)).toBeNull();
    // System dark, override light on screen, toggle back to dark
    expect(nextOverride(false, true)).toBeNull();
  });
});

describe('Theme', () => {
  let service: Theme;

  beforeEach(() => {
    localStorage.removeItem(SCHEME_STORAGE_KEY);
    TestBed.configureTestingModule({});
    service = TestBed.inject(Theme);
  });

  it('follows the system when nothing is stored', () => {
    expect(service.override()).toBeNull();
    expect(service.dark()).toBe(service.systemDark());
  });

  it('stores an override, then clears it when toggled back', () => {
    const startDark = service.dark();
    service.toggle();
    expect(service.dark()).toBe(!startDark);
    expect(localStorage.getItem(SCHEME_STORAGE_KEY)).toBe(startDark ? 'light' : 'dark');

    service.toggle();
    expect(service.dark()).toBe(startDark);
    expect(localStorage.getItem(SCHEME_STORAGE_KEY)).toBeNull();
  });
});
