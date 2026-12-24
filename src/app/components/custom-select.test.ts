import { describe, expect, it } from 'vitest';
import { renderCustomSelect } from './custom-select';

describe('custom select', () => {
  it('keeps a form value while rendering its own branded option menu', () => {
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
    expect(html).toContain('class="custom-select__native"');
    expect(html).toContain('name="partOfSpeech"');
    expect(html).toContain('value="noun" selected');
    expect(html).toContain('role="listbox"');
    expect(html).toContain('data-action="choose-custom-select" data-value="verb"');
    expect(html).not.toContain('<datalist');
  });
});
