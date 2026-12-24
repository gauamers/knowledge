import type { PageFeature } from '../../core/feature-registry';
import { renderExercises } from '../../views/exercises';

export const practiceFeature: PageFeature = {
  id: 'exercises',
  title: 'Practice',
  navigation: { label: 'Practice', icon: 'spark' },
  render: ({ state }) => {
    const entry = state.entries.find((item) => item.id === state.exerciseId) ?? state.entries[0];
    return renderExercises(entry, state.exerciseRevealed, state.settings.writingDirection ?? 'auto');
  },
};
