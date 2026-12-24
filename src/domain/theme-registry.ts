export const THEME_REGISTRY = {
  dark: {
    label: 'Dark',
    description: 'Pure black canvas with quiet graphite surfaces.',
    preview: 'dark',
  },
  light: {
    label: 'Light',
    description: 'Soft white surfaces with clear, dark typography.',
    preview: 'light',
  },
} as const;

export type InterfaceTheme = keyof typeof THEME_REGISTRY;

export function isInterfaceTheme(value: unknown): value is InterfaceTheme {
  return typeof value === 'string' && Object.prototype.hasOwnProperty.call(THEME_REGISTRY, value);
}
