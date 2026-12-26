import { describe, expect, it } from 'vitest';
import { DEFAULT_APP_SETTINGS } from '../../domain/defaults';
import { renderSettings } from './settings';

describe('appearance and accessibility settings', () => {
  it('offers persistent dark and light theme choices', () => {
    const html = renderSettings('localstorage', DEFAULT_APP_SETTINGS, 'appearance');
    expect(html).toContain('Choose your theme');
    expect(html).toContain('data-setting-theme value="dark" checked');
    expect(html).toContain('data-setting-theme value="light"');
    expect(html).toContain('Pure black canvas');
  });

  it('makes Appearance and the new organisation areas reachable from Settings', () => {
    const html = renderSettings('localstorage', DEFAULT_APP_SETTINGS, 'home');
    expect(html).toContain('data-section="appearance"');
    expect(html).toContain('data-section="categories"');
    expect(html).toContain('data-section="dictionary-reading"');
    expect(html).toContain('settings-group__heading">My library');
    expect(html).toContain('settings-group__heading">Experience');
    expect(html).toContain('settings-group__heading">Support');
  });

  it('provides a donation entry point in the Settings home screen', () => {
    const html = renderSettings('localstorage', DEFAULT_APP_SETTINGS, 'home');
    expect(html).toContain('data-action="open-donation-modal"');
    expect(html).toContain('Donate to DICTIONARY');
    expect(html).toContain('Support continued development');
  });

  it('separates interface accessibility controls from dictionary typography', () => {
    const html = renderSettings('localstorage', DEFAULT_APP_SETTINGS, 'reading');
    expect(html).toContain('data-setting-font');
    expect(html).toContain('data-setting-small-text-font');
    expect(html).toContain('High-legibility sans');
    expect(html).not.toContain('Maximum');
    expect(html).toContain('data-setting-high-contrast');
    expect(html).toContain('data-setting-high-secondary-contrast');
    expect(html).toContain('Dictionary content is configured separately.');
    expect(html).toContain('200%');
    expect(html).toContain('value="2"');
    expect(html).not.toContain('DEFAULT LANGUAGE FOR NEW ENTRIES');
    expect(html).not.toContain('BCP 47');
  });

  it('renders a category manager with reorder, delete and reset controls', () => {
    const html = renderSettings('localstorage', DEFAULT_APP_SETTINGS, 'categories');
    expect(html).toContain('data-part-option-row');
    expect(html).toContain('data-action="move-part-option"');
    expect(html).toContain('data-action="delete-part-option"');
    expect(html).toContain('data-action="reset-part-options"');
    expect(html).toContain('13 of 30 categories');
  });

  it('centralises dictionary customisation and deletion in Settings', () => {
    const collection = {
      id: 'dictionary-managed',
      name: 'Canadian English',
      description: '',
      colour: 'blue',
      format: 'compendium' as const,
      entryIds: ['word-1', 'word-2'],
      createdAt: '2026-01-01',
      updatedAt: '2026-01-01',
    };
    const html = renderSettings('localstorage', DEFAULT_APP_SETTINGS, 'dictionary-reading', undefined, [collection]);
    expect(html).toContain('Canadian English');
    expect(html).toContain('2 words');
    expect(html).toContain('data-action="edit-collection-display" data-id="dictionary-managed"');
    expect(html).toContain('data-action="delete-collection" data-id="dictionary-managed"');
  });

  it('offers per-dictionary display controls outside global interface preferences', () => {
    const html = renderSettings('localstorage', DEFAULT_APP_SETTINGS, 'dictionary-reading', undefined, []);
    expect(html).toContain('No dictionaries yet');
    expect(html).toContain('individual type, text sizes, contrast, and sorting');
  });
});
