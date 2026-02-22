export interface UIState {
  selectedPokemonId: number | null;
  drawerOpen: boolean;
  focusIndex: number;
  activeFormId: number | null;
  spriteView: 'front' | 'back';
  spriteShiny: boolean;
  listLayout: 'compact' | 'comfortable' | 'grid';
  theme: 'light' | 'dark';
}

export interface FilterState {
  searchQuery: string;
  selectedTypes: string[];
  selectedGeneration: number | null;
}
