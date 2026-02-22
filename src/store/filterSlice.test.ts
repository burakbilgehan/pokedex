import filterReducer, {
  setSearchQuery,
  toggleTypeFilter,
  clearTypeFilters,
  setGenerationFilter,
  clearAllFilters,
} from './filterSlice';
import type { FilterState } from '../types/ui';

const initialState: FilterState = {
  searchQuery: '',
  selectedTypes: [],
  selectedGeneration: null,
};

describe('filterSlice', () => {
  describe('initial state', () => {
    it('should return the initial state when called with undefined state', () => {
      const state = filterReducer(undefined, { type: '@@INIT' });

      expect(state).toEqual(initialState);
    });
  });

  describe('setSearchQuery', () => {
    it('should set the search query to the given string', () => {
      const state = filterReducer(initialState, setSearchQuery('pikachu'));

      expect(state.searchQuery).toBe('pikachu');
    });

    it('should overwrite the existing search query', () => {
      const modified: FilterState = { ...initialState, searchQuery: 'pikachu' };

      const state = filterReducer(modified, setSearchQuery('charizard'));

      expect(state.searchQuery).toBe('charizard');
    });

    it('should handle setting an empty string', () => {
      const modified: FilterState = { ...initialState, searchQuery: 'pikachu' };

      const state = filterReducer(modified, setSearchQuery(''));

      expect(state.searchQuery).toBe('');
    });

    it('should handle partial search strings', () => {
      const state = filterReducer(initialState, setSearchQuery('pik'));

      expect(state.searchQuery).toBe('pik');
    });

    it('should handle numeric search strings', () => {
      const state = filterReducer(initialState, setSearchQuery('25'));

      expect(state.searchQuery).toBe('25');
    });

    it('should not change other state properties', () => {
      const modified: FilterState = {
        searchQuery: '',
        selectedTypes: ['fire'],
        selectedGeneration: 1,
      };

      const state = filterReducer(modified, setSearchQuery('pikachu'));

      expect(state.selectedTypes).toEqual(['fire']);
      expect(state.selectedGeneration).toBe(1);
    });
  });

  describe('toggleTypeFilter', () => {
    it('should add a type when it is not present', () => {
      const state = filterReducer(initialState, toggleTypeFilter('fire'));

      expect(state.selectedTypes).toEqual(['fire']);
    });

    it('should remove a type when it is already present', () => {
      const modified: FilterState = {
        ...initialState,
        selectedTypes: ['fire'],
      };

      const state = filterReducer(modified, toggleTypeFilter('fire'));

      expect(state.selectedTypes).toEqual([]);
    });

    it('should add multiple types in sequence', () => {
      let state = filterReducer(initialState, toggleTypeFilter('fire'));
      state = filterReducer(state, toggleTypeFilter('water'));
      state = filterReducer(state, toggleTypeFilter('grass'));

      expect(state.selectedTypes).toEqual(['fire', 'water', 'grass']);
    });

    it('should remove only the toggled type and keep others', () => {
      const modified: FilterState = {
        ...initialState,
        selectedTypes: ['fire', 'water', 'grass'],
      };

      const state = filterReducer(modified, toggleTypeFilter('water'));

      expect(state.selectedTypes).toEqual(['fire', 'grass']);
    });

    it('should toggle a type on and off correctly', () => {
      let state = filterReducer(initialState, toggleTypeFilter('electric'));
      expect(state.selectedTypes).toContain('electric');

      state = filterReducer(state, toggleTypeFilter('electric'));
      expect(state.selectedTypes).not.toContain('electric');
      expect(state.selectedTypes).toEqual([]);
    });

    it('should handle toggling the first type in the list off', () => {
      const modified: FilterState = {
        ...initialState,
        selectedTypes: ['fire', 'water'],
      };

      const state = filterReducer(modified, toggleTypeFilter('fire'));

      expect(state.selectedTypes).toEqual(['water']);
    });

    it('should handle toggling the last type in the list off', () => {
      const modified: FilterState = {
        ...initialState,
        selectedTypes: ['fire', 'water'],
      };

      const state = filterReducer(modified, toggleTypeFilter('water'));

      expect(state.selectedTypes).toEqual(['fire']);
    });

    it('should not change other state properties', () => {
      const modified: FilterState = {
        searchQuery: 'pika',
        selectedTypes: [],
        selectedGeneration: 2,
      };

      const state = filterReducer(modified, toggleTypeFilter('fire'));

      expect(state.searchQuery).toBe('pika');
      expect(state.selectedGeneration).toBe(2);
    });
  });

  describe('clearTypeFilters', () => {
    it('should clear all selected types', () => {
      const modified: FilterState = {
        ...initialState,
        selectedTypes: ['fire', 'water', 'grass'],
      };

      const state = filterReducer(modified, clearTypeFilters());

      expect(state.selectedTypes).toEqual([]);
    });

    it('should be safe to call when no types are selected', () => {
      const state = filterReducer(initialState, clearTypeFilters());

      expect(state.selectedTypes).toEqual([]);
    });

    it('should not change other state properties', () => {
      const modified: FilterState = {
        searchQuery: 'pika',
        selectedTypes: ['fire', 'water'],
        selectedGeneration: 3,
      };

      const state = filterReducer(modified, clearTypeFilters());

      expect(state.searchQuery).toBe('pika');
      expect(state.selectedGeneration).toBe(3);
      expect(state.selectedTypes).toEqual([]);
    });
  });

  describe('setGenerationFilter', () => {
    it('should set the generation filter to the given value', () => {
      const state = filterReducer(initialState, setGenerationFilter(1));

      expect(state.selectedGeneration).toBe(1);
    });

    it('should set the generation filter to null', () => {
      const modified: FilterState = { ...initialState, selectedGeneration: 3 };

      const state = filterReducer(modified, setGenerationFilter(null));

      expect(state.selectedGeneration).toBeNull();
    });

    it('should overwrite the existing generation filter', () => {
      const modified: FilterState = { ...initialState, selectedGeneration: 1 };

      const state = filterReducer(modified, setGenerationFilter(5));

      expect(state.selectedGeneration).toBe(5);
    });

    it('should handle all generation values (1-9)', () => {
      for (let gen = 1; gen <= 9; gen++) {
        const state = filterReducer(initialState, setGenerationFilter(gen));
        expect(state.selectedGeneration).toBe(gen);
      }
    });

    it('should not change other state properties', () => {
      const modified: FilterState = {
        searchQuery: 'char',
        selectedTypes: ['fire'],
        selectedGeneration: null,
      };

      const state = filterReducer(modified, setGenerationFilter(1));

      expect(state.searchQuery).toBe('char');
      expect(state.selectedTypes).toEqual(['fire']);
    });
  });

  describe('clearAllFilters', () => {
    it('should reset all filter state to defaults', () => {
      const modified: FilterState = {
        searchQuery: 'pikachu',
        selectedTypes: ['electric', 'fire'],
        selectedGeneration: 1,
      };

      const state = filterReducer(modified, clearAllFilters());

      expect(state).toEqual(initialState);
    });

    it('should reset searchQuery to empty string', () => {
      const modified: FilterState = { ...initialState, searchQuery: 'test' };

      const state = filterReducer(modified, clearAllFilters());

      expect(state.searchQuery).toBe('');
    });

    it('should reset selectedTypes to empty array', () => {
      const modified: FilterState = {
        ...initialState,
        selectedTypes: ['fire', 'water'],
      };

      const state = filterReducer(modified, clearAllFilters());

      expect(state.selectedTypes).toEqual([]);
    });

    it('should reset selectedGeneration to null', () => {
      const modified: FilterState = { ...initialState, selectedGeneration: 5 };

      const state = filterReducer(modified, clearAllFilters());

      expect(state.selectedGeneration).toBeNull();
    });

    it('should be safe to call when already at initial state', () => {
      const state = filterReducer(initialState, clearAllFilters());

      expect(state).toEqual(initialState);
    });
  });

  describe('action interactions', () => {
    it('should handle a full filter workflow', () => {
      let state = filterReducer(initialState, setSearchQuery('char'));
      state = filterReducer(state, toggleTypeFilter('fire'));
      state = filterReducer(state, setGenerationFilter(1));

      expect(state).toEqual({
        searchQuery: 'char',
        selectedTypes: ['fire'],
        selectedGeneration: 1,
      });

      // Clear just types
      state = filterReducer(state, clearTypeFilters());
      expect(state.searchQuery).toBe('char');
      expect(state.selectedTypes).toEqual([]);
      expect(state.selectedGeneration).toBe(1);

      // Clear everything
      state = filterReducer(state, clearAllFilters());
      expect(state).toEqual(initialState);
    });

    it('should allow building up and tearing down filters independently', () => {
      let state = filterReducer(initialState, toggleTypeFilter('water'));
      state = filterReducer(state, toggleTypeFilter('ice'));
      state = filterReducer(state, setSearchQuery('lap'));
      state = filterReducer(state, setGenerationFilter(1));

      // Remove just one type
      state = filterReducer(state, toggleTypeFilter('ice'));
      expect(state.selectedTypes).toEqual(['water']);
      expect(state.searchQuery).toBe('lap');
      expect(state.selectedGeneration).toBe(1);

      // Clear search
      state = filterReducer(state, setSearchQuery(''));
      expect(state.searchQuery).toBe('');
      expect(state.selectedTypes).toEqual(['water']);

      // Remove generation
      state = filterReducer(state, setGenerationFilter(null));
      expect(state.selectedGeneration).toBeNull();
    });
  });
});
