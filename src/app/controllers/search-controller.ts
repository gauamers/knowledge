import type { AppRuntime } from '../core/runtime-contract';
import type { PartOfSpeech } from '../../domain/types';

export class SearchController {
  constructor(private readonly runtime: AppRuntime) {}

  handleInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    if (target.dataset.globalSearch === undefined && target.dataset.searchInput === undefined) return;
    this.runtime.state.search = target.value;
    if (this.runtime.state.view !== 'dictionary') this.runtime.navigate('dictionary');
    else this.runtime.render(true);
  }

  handleChange(event: Event): void {
    const target = event.target as HTMLSelectElement;
    if (target.dataset.filterPos === undefined) return;
    this.runtime.state.partOfSpeech = target.value as PartOfSpeech | 'all';
    this.runtime.render();
  }

  filterByPartOfSpeech(value: string): void {
    this.runtime.state.partOfSpeech = value as PartOfSpeech;
    this.runtime.state.favouritesOnly = false;
    this.runtime.navigate('dictionary');
  }

  toggleFavourites(): void {
    this.runtime.state.favouritesOnly = !this.runtime.state.favouritesOnly;
    this.runtime.render();
  }

  clear(): void {
    this.runtime.state.search = '';
    this.runtime.state.partOfSpeech = 'all';
    this.runtime.state.favouritesOnly = false;
    this.runtime.render();
  }
}
