import uiReducer, {
  selectPokemon,
  closeDrawer,
  setFocusIndex,
  setActiveForm,
  toggleSpriteView,
  toggleSpriteShiny,
  setListLayout,
  toggleTheme,
  setTheme,
} from './uiSlice';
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

describe('uiSlice', () => {
  describe('initial state', () => {
    it('should return the initial state when called with undefined state', () => {
      const state = uiReducer(undefined, { type: '@@INIT' });

      expect(state).toEqual(initialState);
    });
  });

  describe('selectPokemon', () => {
    it('should set selectedPokemonId to the given id', () => {
      const state = uiReducer(initialState, selectPokemon(25));

      expect(state.selectedPokemonId).toBe(25);
    });

    it('should open the drawer', () => {
      const state = uiReducer(initialState, selectPokemon(25));

      expect(state.drawerOpen).toBe(true);
    });

    it('should reset activeFormId to null', () => {
      const modified: UIState = { ...initialState, activeFormId: 42 };

      const state = uiReducer(modified, selectPokemon(25));

      expect(state.activeFormId).toBeNull();
    });

    it('should reset spriteView to front', () => {
      const modified: UIState = { ...initialState, spriteView: 'back' };

      const state = uiReducer(modified, selectPokemon(25));

      expect(state.spriteView).toBe('front');
    });

    it('should reset spriteShiny to false', () => {
      const modified: UIState = { ...initialState, spriteShiny: true };

      const state = uiReducer(modified, selectPokemon(25));

      expect(state.spriteShiny).toBe(false);
    });

    it('should reset all visual state when selecting a different pokemon', () => {
      const modified: UIState = {
        selectedPokemonId: 1,
        drawerOpen: true,
        focusIndex: 5,
        activeFormId: 10,
        spriteView: 'back',
        spriteShiny: true,
        listLayout: 'grid',
        theme: 'dark',
      };

      const state = uiReducer(modified, selectPokemon(150));

      expect(state).toEqual({
        selectedPokemonId: 150,
        drawerOpen: true,
        focusIndex: 5, // focusIndex is NOT reset by selectPokemon
        activeFormId: null,
        spriteView: 'front',
        spriteShiny: false,
        listLayout: 'grid', // listLayout is NOT reset by selectPokemon
        theme: 'dark', // theme is NOT reset by selectPokemon
      });
    });

    it('should handle selecting pokemon id 1', () => {
      const state = uiReducer(initialState, selectPokemon(1));

      expect(state.selectedPokemonId).toBe(1);
      expect(state.drawerOpen).toBe(true);
    });

    it('should handle selecting a high pokemon id', () => {
      const state = uiReducer(initialState, selectPokemon(1025));

      expect(state.selectedPokemonId).toBe(1025);
    });

    it('should allow re-selecting the same pokemon (resets state)', () => {
      const modified: UIState = {
        ...initialState,
        selectedPokemonId: 25,
        drawerOpen: true,
        spriteView: 'back',
        spriteShiny: true,
        activeFormId: 3,
      };

      const state = uiReducer(modified, selectPokemon(25));

      expect(state.selectedPokemonId).toBe(25);
      expect(state.spriteView).toBe('front');
      expect(state.spriteShiny).toBe(false);
      expect(state.activeFormId).toBeNull();
    });
  });

  describe('closeDrawer', () => {
    it('should set drawerOpen to false', () => {
      const modified: UIState = { ...initialState, drawerOpen: true };

      const state = uiReducer(modified, closeDrawer());

      expect(state.drawerOpen).toBe(false);
    });

    it('should not change other state properties', () => {
      const modified: UIState = {
        selectedPokemonId: 25,
        drawerOpen: true,
        focusIndex: 3,
        activeFormId: 10,
        spriteView: 'back',
        spriteShiny: true,
        listLayout: 'grid',
        theme: 'dark',
      };

      const state = uiReducer(modified, closeDrawer());

      expect(state.selectedPokemonId).toBe(25);
      expect(state.focusIndex).toBe(3);
      expect(state.activeFormId).toBe(10);
      expect(state.spriteView).toBe('back');
      expect(state.spriteShiny).toBe(true);
      expect(state.listLayout).toBe('grid');
      expect(state.theme).toBe('dark');
    });

    it('should be idempotent when drawer is already closed', () => {
      const state = uiReducer(initialState, closeDrawer());

      expect(state.drawerOpen).toBe(false);
    });
  });

  describe('setFocusIndex', () => {
    it('should set focusIndex to the given value', () => {
      const state = uiReducer(initialState, setFocusIndex(5));

      expect(state.focusIndex).toBe(5);
    });

    it('should handle setting focusIndex to 0', () => {
      const modified: UIState = { ...initialState, focusIndex: 10 };

      const state = uiReducer(modified, setFocusIndex(0));

      expect(state.focusIndex).toBe(0);
    });

    it('should handle large index values', () => {
      const state = uiReducer(initialState, setFocusIndex(999));

      expect(state.focusIndex).toBe(999);
    });

    it('should not change other state properties', () => {
      const modified: UIState = {
        ...initialState,
        selectedPokemonId: 25,
        drawerOpen: true,
      };

      const state = uiReducer(modified, setFocusIndex(7));

      expect(state.selectedPokemonId).toBe(25);
      expect(state.drawerOpen).toBe(true);
      expect(state.focusIndex).toBe(7);
    });
  });

  describe('setActiveForm', () => {
    it('should set activeFormId to the given id', () => {
      const state = uiReducer(initialState, setActiveForm(42));

      expect(state.activeFormId).toBe(42);
    });

    it('should set activeFormId to null', () => {
      const modified: UIState = { ...initialState, activeFormId: 42 };

      const state = uiReducer(modified, setActiveForm(null));

      expect(state.activeFormId).toBeNull();
    });

    it('should allow changing from one form to another', () => {
      const modified: UIState = { ...initialState, activeFormId: 10 };

      const state = uiReducer(modified, setActiveForm(20));

      expect(state.activeFormId).toBe(20);
    });

    it('should not change other state properties', () => {
      const modified: UIState = {
        ...initialState,
        selectedPokemonId: 25,
        spriteView: 'back',
      };

      const state = uiReducer(modified, setActiveForm(5));

      expect(state.selectedPokemonId).toBe(25);
      expect(state.spriteView).toBe('back');
    });
  });

  describe('toggleSpriteView', () => {
    it('should toggle from front to back', () => {
      const state = uiReducer(initialState, toggleSpriteView());

      expect(state.spriteView).toBe('back');
    });

    it('should toggle from back to front', () => {
      const modified: UIState = { ...initialState, spriteView: 'back' };

      const state = uiReducer(modified, toggleSpriteView());

      expect(state.spriteView).toBe('front');
    });

    it('should toggle back and forth correctly', () => {
      let state = uiReducer(initialState, toggleSpriteView());
      expect(state.spriteView).toBe('back');

      state = uiReducer(state, toggleSpriteView());
      expect(state.spriteView).toBe('front');

      state = uiReducer(state, toggleSpriteView());
      expect(state.spriteView).toBe('back');
    });

    it('should not change other state properties', () => {
      const modified: UIState = {
        ...initialState,
        selectedPokemonId: 25,
        spriteShiny: true,
      };

      const state = uiReducer(modified, toggleSpriteView());

      expect(state.selectedPokemonId).toBe(25);
      expect(state.spriteShiny).toBe(true);
    });
  });

  describe('toggleSpriteShiny', () => {
    it('should toggle from false to true', () => {
      const state = uiReducer(initialState, toggleSpriteShiny());

      expect(state.spriteShiny).toBe(true);
    });

    it('should toggle from true to false', () => {
      const modified: UIState = { ...initialState, spriteShiny: true };

      const state = uiReducer(modified, toggleSpriteShiny());

      expect(state.spriteShiny).toBe(false);
    });

    it('should toggle back and forth correctly', () => {
      let state = uiReducer(initialState, toggleSpriteShiny());
      expect(state.spriteShiny).toBe(true);

      state = uiReducer(state, toggleSpriteShiny());
      expect(state.spriteShiny).toBe(false);
    });

    it('should not change other state properties', () => {
      const modified: UIState = {
        ...initialState,
        selectedPokemonId: 25,
        spriteView: 'back',
      };

      const state = uiReducer(modified, toggleSpriteShiny());

      expect(state.selectedPokemonId).toBe(25);
      expect(state.spriteView).toBe('back');
    });
  });

  describe('action interactions', () => {
    it('should handle a full user flow: select, toggle view, toggle shiny, close', () => {
      let state = uiReducer(initialState, selectPokemon(25));
      expect(state.selectedPokemonId).toBe(25);
      expect(state.drawerOpen).toBe(true);

      state = uiReducer(state, toggleSpriteView());
      expect(state.spriteView).toBe('back');

      state = uiReducer(state, toggleSpriteShiny());
      expect(state.spriteShiny).toBe(true);

      state = uiReducer(state, setActiveForm(100));
      expect(state.activeFormId).toBe(100);

      state = uiReducer(state, closeDrawer());
      expect(state.drawerOpen).toBe(false);
      // Other state should remain
      expect(state.selectedPokemonId).toBe(25);
      expect(state.spriteView).toBe('back');
      expect(state.spriteShiny).toBe(true);
      expect(state.activeFormId).toBe(100);
    });

    it('should reset visual state when selecting a new pokemon after customization', () => {
      let state = uiReducer(initialState, selectPokemon(25));
      state = uiReducer(state, toggleSpriteView());
      state = uiReducer(state, toggleSpriteShiny());
      state = uiReducer(state, setActiveForm(50));

      // Selecting a new pokemon should reset visual state
      state = uiReducer(state, selectPokemon(150));

      expect(state.selectedPokemonId).toBe(150);
      expect(state.drawerOpen).toBe(true);
      expect(state.activeFormId).toBeNull();
      expect(state.spriteView).toBe('front');
      expect(state.spriteShiny).toBe(false);
    });
  });

  describe('setListLayout', () => {
    it('should set listLayout to compact', () => {
      const state = uiReducer(initialState, setListLayout('compact'));

      expect(state.listLayout).toBe('compact');
    });

    it('should set listLayout to grid', () => {
      const state = uiReducer(initialState, setListLayout('grid'));

      expect(state.listLayout).toBe('grid');
    });

    it('should set listLayout to comfortable', () => {
      const modified: UIState = { ...initialState, listLayout: 'grid' };

      const state = uiReducer(modified, setListLayout('comfortable'));

      expect(state.listLayout).toBe('comfortable');
    });

    it('should overwrite the existing layout', () => {
      const modified: UIState = { ...initialState, listLayout: 'compact' };

      const state = uiReducer(modified, setListLayout('grid'));

      expect(state.listLayout).toBe('grid');
    });

    it('should not change other state properties', () => {
      const modified: UIState = {
        ...initialState,
        selectedPokemonId: 25,
        theme: 'dark',
      };

      const state = uiReducer(modified, setListLayout('compact'));

      expect(state.selectedPokemonId).toBe(25);
      expect(state.theme).toBe('dark');
    });
  });

  describe('toggleTheme', () => {
    it('should toggle from dark to light', () => {
      const state = uiReducer(initialState, toggleTheme());

      expect(state.theme).toBe('light');
    });

    it('should toggle from light to dark', () => {
      const modified: UIState = { ...initialState, theme: 'light' };

      const state = uiReducer(modified, toggleTheme());

      expect(state.theme).toBe('dark');
    });

    it('should toggle back and forth correctly', () => {
      let state = uiReducer(initialState, toggleTheme());
      expect(state.theme).toBe('light');

      state = uiReducer(state, toggleTheme());
      expect(state.theme).toBe('dark');

      state = uiReducer(state, toggleTheme());
      expect(state.theme).toBe('light');
    });

    it('should not change other state properties', () => {
      const modified: UIState = {
        ...initialState,
        selectedPokemonId: 25,
        listLayout: 'grid',
      };

      const state = uiReducer(modified, toggleTheme());

      expect(state.selectedPokemonId).toBe(25);
      expect(state.listLayout).toBe('grid');
    });
  });

  describe('setTheme', () => {
    it('should set theme to dark', () => {
      const state = uiReducer(initialState, setTheme('dark'));

      expect(state.theme).toBe('dark');
    });

    it('should set theme to light', () => {
      const modified: UIState = { ...initialState, theme: 'dark' };

      const state = uiReducer(modified, setTheme('light'));

      expect(state.theme).toBe('light');
    });

    it('should be idempotent when setting the same theme', () => {
      const state = uiReducer(initialState, setTheme('dark'));

      expect(state.theme).toBe('dark');
    });

    it('should not change other state properties', () => {
      const modified: UIState = {
        ...initialState,
        selectedPokemonId: 25,
        listLayout: 'compact',
      };

      const state = uiReducer(modified, setTheme('dark'));

      expect(state.selectedPokemonId).toBe(25);
      expect(state.listLayout).toBe('compact');
    });
  });
});
