import { describe, expect, it } from 'vitest';
import { renderDictionary } from './dictionary';

describe('Words search screen', () => {
  it('does not offer word creation outside a dictionary', () => {
    const html = renderDictionary({
      entries: [],
      query: '',
      partOfSpeech: 'all',
      favouritesOnly: false,
    });
    expect(html).not.toContain('data-action="new-entry"');
    expect(html).toContain('Open a dictionary to add its first word.');
    expect(html).toContain('custom-select__menu');
    expect(html).toContain('data-layout-safety="toolbar"');
    expect(html).toContain('data-layout-item');
    expect(html).toContain('data-layout-text');
  });
});
