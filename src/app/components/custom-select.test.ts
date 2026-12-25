import { describe, expect, it } from 'vitest';
import { renderCustomSelect } from './custom-select';

describe('custom select', () => {
  it('uses an in-app popover and a hidden form value instead of a native select', () => {
    const html = renderCustomSelect({
      id: 'part-of-speech',
      name: 'partOfSpeech',
      label: 'Part of speech',
      value: 'noun',
      options: [
        { value: 'noun', label: 'Noun' },
        { value: 'verb', label: 'Verb' },
      ],
    });
    expect(html).toContain('class="custom-select__value-input" type="hidden"');
    expect(html).toContain('name="partOfSpeech"');
    expect(html).toContain('value="noun"');
    expect(html).toContain('aria-haspopup="listbox"');
    expect(html).toContain('popover="manual"');
    expect(html).toContain('role="listbox"');
    expect(html).toContain('data-action="choose-custom-select" data-value="verb"');
    expect(html).toContain('aria-selected="true"');
    expect(html).not.toContain('<select');
    expect(html).not.toContain('<datalist');
  });
});
