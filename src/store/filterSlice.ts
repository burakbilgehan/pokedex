import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { FilterState } from '../types/ui';

const initialState: FilterState = {
  searchQuery: '',
  selectedTypes: [],
  selectedGeneration: null,
};

export const filterSlice = createSlice({
  name: 'filter',
  initialState,
  reducers: {
    setSearchQuery(state, action: PayloadAction<string>) {
      state.searchQuery = action.payload;
    },
    toggleTypeFilter(state, action: PayloadAction<string>) {
      const type = action.payload;
      const index = state.selectedTypes.indexOf(type);
      if (index === -1) {
        state.selectedTypes.push(type);
      } else {
        state.selectedTypes.splice(index, 1);
      }
    },
    clearTypeFilters(state) {
      state.selectedTypes = [];
    },
    setGenerationFilter(state, action: PayloadAction<number | null>) {
      state.selectedGeneration = action.payload;
    },
    clearAllFilters(state) {
      state.searchQuery = '';
      state.selectedTypes = [];
      state.selectedGeneration = null;
    },
  },
});

export const {
  setSearchQuery,
  toggleTypeFilter,
  clearTypeFilters,
  setGenerationFilter,
  clearAllFilters,
} = filterSlice.actions;

export default filterSlice.reducer;
