/**
 * Optional areas can be switched off without changing the lexical core.
 * Change a value to false to remove that page from routing and navigation.
 */
export const FEATURE_FLAGS = {
  practice: true,
  settings: true,
} as const;

export type OptionalFeatureFlags = {
  [Key in keyof typeof FEATURE_FLAGS]?: boolean;
};
