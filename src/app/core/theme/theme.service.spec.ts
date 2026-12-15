import { TestBed } from '@angular/core/testing';

import { SCHEME_STORAGE_KEY, Theme } from './theme.service';

describe('Theme', () => {
  let service: Theme;
  const meta = () => document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');

  beforeEach(() => {
    localStorage.removeItem(SCHEME_STORAGE_KEY);
    if (!meta()) {
      const m = document.createElement('meta');
      m.name = 'color-scheme';
      document.head.append(m);
    }
    meta()!.content = 'light dark';
    TestBed.configureTestingModule({});
    service = TestBed.inject(Theme);
  });

  it('follows the system when nothing is stored', () => {
    expect(service.choice()).toBe('system');
  });

  it('stores a light or dark choice and applies it', () => {
    service.choose('dark');
    expect(service.choice()).toBe('dark');
    expect(localStorage.getItem(SCHEME_STORAGE_KEY)).toBe('dark');
    expect(meta()!.content).toBe('dark');
  });

  it('clears the stored choice when going back to the system', () => {
    service.choose('light');
    service.choose('system');
    expect(service.choice()).toBe('system');
    expect(localStorage.getItem(SCHEME_STORAGE_KEY)).toBeNull();
    expect(meta()!.content).toBe('light dark');
  });
});
