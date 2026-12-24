import type { AppView } from '../../domain/types';
import type { FeatureRenderContext } from './runtime-contract';

export interface NavigationDescriptor {
  label: string;
  icon: string;
}

export interface PageFeature {
  id: AppView;
  title: string;
  navigation?: NavigationDescriptor;
  render(context: FeatureRenderContext): string;
}

export class FeatureRegistry {
  private readonly features = new Map<AppView, PageFeature>();

  register(feature: PageFeature): () => void {
    if (this.features.has(feature.id)) throw new Error('Feature already registered: ' + feature.id);
    this.features.set(feature.id, feature);
    return () => this.features.delete(feature.id);
  }

  has(id: AppView): boolean {
    return this.features.has(id);
  }

  get(id: AppView): PageFeature | undefined {
    return this.features.get(id);
  }

  navigation(): PageFeature[] {
    return [...this.features.values()].filter((feature) => Boolean(feature.navigation));
  }

  render(id: AppView, context: FeatureRenderContext): string | undefined {
    const feature = this.features.get(id);
    if (!feature) return undefined;
    try {
      return feature.render(context);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Erro inesperado nesta área.';
      const safeMessage = message.replace(/[&<>"']/g, '');
      return '<section class="page-view"><div class="feature-error" role="alert"><span class="eyebrow">ÁREA INDISPONÍVEL</span><h1>' +
        feature.title + '</h1><p>' + safeMessage +
        '</p><p>As restantes áreas da biblioteca continuam disponíveis.</p></div></section>';
    }
  }

  list(): AppView[] {
    return [...this.features.keys()];
  }
}
