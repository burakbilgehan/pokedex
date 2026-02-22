import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { configureStore } from '@reduxjs/toolkit';
import { Provider } from 'react-redux';
import { vi, describe, it, expect, beforeEach, beforeAll, afterEach, afterAll } from 'vitest';
import { PokemonDetail } from './PokemonDetail';
import { pokemonApi } from '../../store/pokemonApi';
import uiReducer, { selectPokemon, closeDrawer } from '../../store/uiSlice';
import filterReducer from '../../store/filterSlice';
import { server } from '../../test/mocks/server';
import type { EnhancedStore } from '@reduxjs/toolkit';

// ─── MSW Server Setup ─────────────────────────────────────────────────────────

beforeAll(() => server.listen({ onUnhandledRequest: 'bypass' }));
afterEach(() => {
  server.resetHandlers();
});
afterAll(() => server.close());

// ─── Helpers ──────────────────────────────────────────────────────────────────

type TestStore = ReturnType<typeof createTestStore>;

function createTestStore(preloadedUi?: Partial<{
  selectedPokemonId: number | null;
  drawerOpen: boolean;
  focusIndex: number;
  activeFormId: number | null;
  spriteView: 'front' | 'back';
  spriteShiny: boolean;
  listLayout: 'compact' | 'comfortable' | 'grid';
  theme: 'light' | 'dark';
}>) {
  return configureStore({
    reducer: {
      [pokemonApi.reducerPath]: pokemonApi.reducer,
      ui: uiReducer,
      filter: filterReducer,
    },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().concat(pokemonApi.middleware),
    preloadedState: preloadedUi
      ? {
          ui: {
            selectedPokemonId: null,
            drawerOpen: false,
            focusIndex: 0,
            activeFormId: null,
            spriteView: 'front' as const,
            spriteShiny: false,
            listLayout: 'comfortable' as const,
            theme: 'dark' as const,
            ...preloadedUi,
          },
        }
      : undefined,
  });
}

function renderWithStore(store: TestStore) {
  return render(
    <Provider store={store}>
      <PokemonDetail />
    </Provider>,
  );
}

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('PokemonDetail (Drawer)', () => {
  describe('drawer visibility', () => {
    it('should render nothing when drawer is closed', () => {
      const store = createTestStore({ drawerOpen: false, selectedPokemonId: null });
      const { container } = renderWithStore(store);

      expect(container.innerHTML).toBe('');
    });

    it('should render nothing when selectedPokemonId is null even if drawerOpen is true', () => {
      const store = createTestStore({ drawerOpen: true, selectedPokemonId: null });
      const { container } = renderWithStore(store);

      expect(container.innerHTML).toBe('');
    });

    it('should render the drawer when drawerOpen is true and a pokemon is selected', async () => {
      const store = createTestStore({ drawerOpen: true, selectedPokemonId: 1 });
      renderWithStore(store);

      // The drawer element renders immediately (even while loading)
      const drawer = screen.getByLabelText('Pokemon detail');
      expect(drawer).toBeInTheDocument();
    });
  });

  describe('drawer content', () => {
    it('should show a loading state while fetching pokemon data', () => {
      const store = createTestStore({ drawerOpen: true, selectedPokemonId: 1 });
      renderWithStore(store);

      expect(screen.getByText('Loading data...')).toBeInTheDocument();
    });

    it('should show the pokemon name after data loads', async () => {
      const store = createTestStore({ drawerOpen: true, selectedPokemonId: 1 });
      renderWithStore(store);

      await waitFor(() => {
        expect(screen.getByText('Bulbasaur')).toBeInTheDocument();
      });
    });

    it('should show the dex number in the title bar', async () => {
      const store = createTestStore({ drawerOpen: true, selectedPokemonId: 25 });
      renderWithStore(store);

      await waitFor(() => {
        expect(screen.getByText('#025')).toBeInTheDocument();
      });
    });

    it('should show the pokemon name for Pikachu', async () => {
      const store = createTestStore({ drawerOpen: true, selectedPokemonId: 25 });
      renderWithStore(store);

      await waitFor(() => {
        expect(screen.getByText('Pikachu')).toBeInTheDocument();
      });
    });
  });

  describe('drawer open via store dispatch', () => {
    it('should open the drawer when selectPokemon is dispatched', async () => {
      const store = createTestStore();
      const { rerender } = renderWithStore(store);

      // Initially nothing rendered
      expect(screen.queryByLabelText('Pokemon detail')).not.toBeInTheDocument();

      // Dispatch selectPokemon
      store.dispatch(selectPokemon(1));

      // Re-render with updated store
      rerender(
        <Provider store={store}>
          <PokemonDetail />
        </Provider>,
      );

      expect(screen.getByLabelText('Pokemon detail')).toBeInTheDocument();
    });
  });

  describe('close button', () => {
    it('should render a close button with proper aria-label', async () => {
      const store = createTestStore({ drawerOpen: true, selectedPokemonId: 1 });
      renderWithStore(store);

      const closeButton = screen.getByLabelText('Close detail drawer');
      expect(closeButton).toBeInTheDocument();
    });

    it('should close the drawer when close button is clicked', async () => {
      const store = createTestStore({ drawerOpen: true, selectedPokemonId: 1 });
      renderWithStore(store);

      const closeButton = screen.getByLabelText('Close detail drawer');
      fireEvent.click(closeButton);

      // Verify the store state updated
      expect(store.getState().ui.drawerOpen).toBe(false);
    });

    it('should hide the drawer content after close button click', async () => {
      const store = createTestStore({ drawerOpen: true, selectedPokemonId: 1 });
      const { rerender } = renderWithStore(store);

      const closeButton = screen.getByLabelText('Close detail drawer');
      fireEvent.click(closeButton);

      // Re-render to reflect store changes
      rerender(
        <Provider store={store}>
          <PokemonDetail />
        </Provider>,
      );

      expect(screen.queryByLabelText('Pokemon detail')).not.toBeInTheDocument();
    });
  });

  describe('close via store dispatch', () => {
    it('should hide the drawer when closeDrawer is dispatched', () => {
      const store = createTestStore({ drawerOpen: true, selectedPokemonId: 1 });
      const { rerender } = renderWithStore(store);

      expect(screen.getByLabelText('Pokemon detail')).toBeInTheDocument();

      store.dispatch(closeDrawer());

      rerender(
        <Provider store={store}>
          <PokemonDetail />
        </Provider>,
      );

      expect(screen.queryByLabelText('Pokemon detail')).not.toBeInTheDocument();
    });
  });

  describe('selecting different pokemon', () => {
    it('should update the displayed pokemon when a new one is selected', async () => {
      const store = createTestStore({ drawerOpen: true, selectedPokemonId: 1 });
      const { rerender } = renderWithStore(store);

      // Wait for first pokemon to load
      await waitFor(() => {
        expect(screen.getByText('Bulbasaur')).toBeInTheDocument();
      });

      // Select a different pokemon
      store.dispatch(selectPokemon(25));

      rerender(
        <Provider store={store}>
          <PokemonDetail />
        </Provider>,
      );

      await waitFor(() => {
        expect(screen.getByText('Pikachu')).toBeInTheDocument();
      });
    });
  });
});
