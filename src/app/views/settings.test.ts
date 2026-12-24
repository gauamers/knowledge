import { describe, expect, it } from 'vitest';
import { DEFAULT_APP_SETTINGS } from '../../domain/defaults';
import { renderSettings } from './settings';

describe('appearance settings', () => {
  it('offers persistent dark and light theme choices', () => {
    const html = renderSettings('localstorage', DEFAULT_APP_SETTINGS, 'appearance');
    expect(html).toContain('Choose your theme');
    expect(html).toContain('data-setting-theme value="dark" checked');
    expect(html).toContain('data-setting-theme value="light"');
    expect(html).toContain('Pure black canvas');
  });

  it('makes Appearance reachable from the Settings home screen', () => {
    const html = renderSettings('localstorage', DEFAULT_APP_SETTINGS, 'home');
    expect(html).toContain('data-section="appearance"');
    expect(html).toContain('Choose a dark or light interface');
  });
});
