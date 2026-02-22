import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { UIState } from '../types/ui';

const initialState: UIState = {
  selectedPokemonId: null,
  drawerOpen: false,
  focusIndex: 0,
  activeFormId: null,
  spriteView: 'front',
  spriteShiny: false,
  listLayout: 'comfortable',
  theme: 'dark',
};

export const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    selectPokemon(state, action: PayloadAction<number>) {
      state.selectedPokemonId = action.payload;
      state.drawerOpen = true;
      state.activeFormId = null;
      state.spriteView = 'front';
      state.spriteShiny = false;
    },
    closeDrawer(state) {
      state.drawerOpen = false;
    },
    setFocusIndex(state, action: PayloadAction<number>) {
      state.focusIndex = action.payload;
    },
    setActiveForm(state, action: PayloadAction<number | null>) {
      state.activeFormId = action.payload;
    },
    toggleSpriteView(state) {
      state.spriteView = state.spriteView === 'front' ? 'back' : 'front';
    },
    toggleSpriteShiny(state) {
      state.spriteShiny = !state.spriteShiny;
    },
    setListLayout(state, action: PayloadAction<'compact' | 'comfortable' | 'grid'>) {
      state.listLayout = action.payload;
    },
    toggleTheme(state) {
      state.theme = state.theme === 'light' ? 'dark' : 'light';
    },
    setTheme(state, action: PayloadAction<'light' | 'dark'>) {
      state.theme = action.payload;
    },
  },
});

export const {
  selectPokemon,
  closeDrawer,
  setFocusIndex,
  setActiveForm,
  toggleSpriteView,
  toggleSpriteShiny,
  setListLayout,
  toggleTheme,
  setTheme,
} = uiSlice.actions;

export default uiSlice.reducer;
