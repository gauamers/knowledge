import { describe, expect, it } from 'vitest';
import {
  INTERFACE_TEXT_SCALES,
  normaliseDictionaryDisplay,
  normaliseInterfaceLanguage,
  normaliseInterfaceTextScale,
} from './defaults';

describe('display scale compatibility', () => {
  it('offers interface text scaling up to 200 percent', () => {
    expect(INTERFACE_TEXT_SCALES).toEqual([0.9, 1, 1.12, 1.24, 1.5, 1.75, 2]);
    expect(normaliseInterfaceTextScale(2)).toBe(2);
  });

  it('retains independently configured dictionary typography through 200 percent', () => {
    const display = normaliseDictionaryDisplay({
      headingScale: 2,
      meaningScale: 2,
      exampleScale: 2,
      relationScale: 2,
    });
    expect(display.headingScale).toBe(2);
    expect(display.meaningScale).toBe(2);
    expect(display.exampleScale).toBe(2);
    expect(display.relationScale).toBe(2);
  });
});


describe('interface locale compatibility', () => {
  it('preserves each supported product locale', () => {
    expect(normaliseInterfaceLanguage('en-CA')).toBe('en-CA');
    expect(normaliseInterfaceLanguage('pt-BR')).toBe('pt-BR');
    expect(normaliseInterfaceLanguage('es-AR')).toBe('es-AR');
  });

  it('falls back safely for unknown or malformed locales', () => {
    expect(normaliseInterfaceLanguage('pt-PT')).toBe('en-CA');
    expect(normaliseInterfaceLanguage(null)).toBe('en-CA');
  });
});
