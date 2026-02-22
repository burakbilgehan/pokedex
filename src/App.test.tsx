import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { configureStore } from '@reduxjs/toolkit';
import { Provider } from 'react-redux';
import { vi, describe, it, expect, beforeEach, beforeAll, afterEach, afterAll } from 'vitest';
import App from './App';
import { pokemonApi } from './store/pokemonApi';
import uiReducer from './store/uiSlice';
import filterReducer from './store/filterSlice';
import { server } from './test/mocks/server';
import { http, HttpResponse } from 'msw';

// ─── MSW Server Setup ─────────────────────────────────────────────────────────

beforeAll(() => server.listen({ onUnhandledRequest: 'bypass' }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

// ─── Mock react-window (v2) to render items without needing real height ───────

vi.mock('react-window', () => ({
  List: ({ rowCount, rowComponent: RowComponent, rowProps }: any) => {
    // Render up to 10 visible rows for testing
    const count = Math.min(rowCount, 10);
    return (
      <div data-testid="virtual-list" role="listbox">
        {Array.from({ length: count }, (_, index) => (
          <RowComponent
            key={index}
            index={index}
            style={{}}
            ariaAttributes={{
              'aria-posinset': index + 1,
              'aria-setsize': rowCount,
              role: 'listitem' as const,
            }}
            {...rowProps}
          />
        ))}
      </div>
    );
  },
}));

// ─── Mock react-router-dom BrowserRouter (not needed for these tests) ─────────

vi.mock('react-router-dom', () => ({
  BrowserRouter: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

// ─── Helpers ──────────────────────────────────────────────────────────────────

function createTestStore() {
  return configureStore({
    reducer: {
      [pokemonApi.reducerPath]: pokemonApi.reducer,
      ui: uiReducer,
      filter: filterReducer,
    },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().concat(pokemonApi.middleware),
  });
}

function renderApp(store?: ReturnType<typeof createTestStore>) {
  const testStore = store ?? createTestStore();
  return {
    store: testStore,
    ...render(
      <Provider store={testStore}>
        <App />
      </Provider>,
    ),
  };
}

function pressKey(key: string, options: Partial<KeyboardEvent> = {}) {
  fireEvent.keyDown(window, { key, ...options });
}

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('App', () => {
  describe('initial render', () => {
    it('should render the Pokedex title', async () => {
      renderApp();

      expect(screen.getByText('POKEDEX')).toBeInTheDocument();
    });

    it('should render the search filter', async () => {
      renderApp();

      expect(screen.getByTestId('search-input')).toBeInTheDocument();
    });
  });

  describe('keyboard navigation', () => {
    it('should set focusIndex to 1 when ArrowDown is pressed', async () => {
      const { store } = renderApp();

      // Wait for pokemon list to load
      await waitFor(() => {
        expect(screen.getByTestId('virtual-list')).toBeInTheDocument();
      });

      expect(store.getState().ui.focusIndex).toBe(0);

      act(() => {
        pressKey('ArrowDown');
      });

      expect(store.getState().ui.focusIndex).toBe(1);
    });

    it('should increment focusIndex on multiple ArrowDown presses', async () => {
      const { store } = renderApp();

      await waitFor(() => {
        expect(screen.getByTestId('virtual-list')).toBeInTheDocument();
      });

      // Each press must be in its own act() because the handleKeyDown callback
      // depends on the current focusIndex, which updates after each dispatch.
      // React needs to re-render between presses to pick up the new closure.
      act(() => { pressKey('ArrowDown'); });
      act(() => { pressKey('ArrowDown'); });
      act(() => { pressKey('ArrowDown'); });

      expect(store.getState().ui.focusIndex).toBe(3);
    });

    it('should decrement focusIndex when ArrowUp is pressed', async () => {
      const { store } = renderApp();

      await waitFor(() => {
        expect(screen.getByTestId('virtual-list')).toBeInTheDocument();
      });

      // First move down to index 3
      act(() => { pressKey('ArrowDown'); });
      act(() => { pressKey('ArrowDown'); });
      act(() => { pressKey('ArrowDown'); });

      expect(store.getState().ui.focusIndex).toBe(3);

      // Then move up
      act(() => { pressKey('ArrowUp'); });

      expect(store.getState().ui.focusIndex).toBe(2);
    });

    it('should not go below 0 when ArrowUp is pressed at index 0', async () => {
      const { store } = renderApp();

      await waitFor(() => {
        expect(screen.getByTestId('virtual-list')).toBeInTheDocument();
      });

      expect(store.getState().ui.focusIndex).toBe(0);

      act(() => {
        pressKey('ArrowUp');
      });

      expect(store.getState().ui.focusIndex).toBe(0);
    });

    it('should not exceed list length when ArrowDown pressed at last item', async () => {
      const { store } = renderApp();

      await waitFor(() => {
        expect(screen.getByTestId('virtual-list')).toBeInTheDocument();
      });

      // Our mock data has 5 pokemon, max index is 4
      // Press down more times than there are items
      for (let i = 0; i < 10; i++) {
        act(() => { pressKey('ArrowDown'); });
      }

      expect(store.getState().ui.focusIndex).toBe(4);
    });

    it('should open the drawer when Enter is pressed', async () => {
      const { store } = renderApp();

      await waitFor(() => {
        expect(screen.getByTestId('virtual-list')).toBeInTheDocument();
      });

      expect(store.getState().ui.drawerOpen).toBe(false);

      act(() => {
        pressKey('Enter');
      });

      expect(store.getState().ui.drawerOpen).toBe(true);
      expect(store.getState().ui.selectedPokemonId).toBe(1); // First pokemon (bulbasaur)
    });

    it('should select the focused pokemon on Enter', async () => {
      const { store } = renderApp();

      await waitFor(() => {
        expect(screen.getByTestId('virtual-list')).toBeInTheDocument();
      });

      // Move focus to index 1 (ivysaur, id=2)
      act(() => { pressKey('ArrowDown'); });

      act(() => {
        pressKey('Enter');
      });

      expect(store.getState().ui.selectedPokemonId).toBe(2);
    });

    it('should close the drawer when Escape is pressed', async () => {
      const { store } = renderApp();

      await waitFor(() => {
        expect(screen.getByTestId('virtual-list')).toBeInTheDocument();
      });

      // Open the drawer first
      act(() => {
        pressKey('Enter');
      });

      expect(store.getState().ui.drawerOpen).toBe(true);

      // Close with Escape
      act(() => {
        pressKey('Escape');
      });

      expect(store.getState().ui.drawerOpen).toBe(false);
    });

    it('should not close drawer on Escape when drawer is already closed', async () => {
      const { store } = renderApp();

      await waitFor(() => {
        expect(screen.getByTestId('virtual-list')).toBeInTheDocument();
      });

      expect(store.getState().ui.drawerOpen).toBe(false);

      act(() => {
        pressKey('Escape');
      });

      expect(store.getState().ui.drawerOpen).toBe(false);
    });

    it('should not handle keyboard events when focus is in an input', async () => {
      const { store } = renderApp();

      await waitFor(() => {
        expect(screen.getByTestId('virtual-list')).toBeInTheDocument();
      });

      const searchInput = screen.getByTestId('search-input');

      // Fire keydown on the input element (should be ignored by the handler)
      fireEvent.keyDown(searchInput, { key: 'ArrowDown' });

      expect(store.getState().ui.focusIndex).toBe(0);
    });
  });

  describe('auto-focus search on letter key', () => {
    it('should focus the search input when a letter key is pressed', async () => {
      renderApp();

      await waitFor(() => {
        expect(screen.getByTestId('virtual-list')).toBeInTheDocument();
      });

      const searchInput = screen.getByTestId('search-input');
      expect(document.activeElement).not.toBe(searchInput);

      act(() => {
        pressKey('p');
      });

      expect(document.activeElement).toBe(searchInput);
    });

    it('should focus the search input when a digit key is pressed', async () => {
      renderApp();

      await waitFor(() => {
        expect(screen.getByTestId('virtual-list')).toBeInTheDocument();
      });

      act(() => {
        pressKey('1');
      });

      expect(document.activeElement).toBe(screen.getByTestId('search-input'));
    });

    it('should focus the search input when # key is pressed', async () => {
      renderApp();

      await waitFor(() => {
        expect(screen.getByTestId('virtual-list')).toBeInTheDocument();
      });

      act(() => {
        pressKey('#');
      });

      expect(document.activeElement).toBe(screen.getByTestId('search-input'));
    });

    it('should not focus search input on Ctrl+key combinations', async () => {
      renderApp();

      await waitFor(() => {
        expect(screen.getByTestId('virtual-list')).toBeInTheDocument();
      });

      const searchInput = screen.getByTestId('search-input');

      act(() => {
        pressKey('a', { ctrlKey: true });
      });

      expect(document.activeElement).not.toBe(searchInput);
    });

    it('should not focus search input on Alt+key combinations', async () => {
      renderApp();

      await waitFor(() => {
        expect(screen.getByTestId('virtual-list')).toBeInTheDocument();
      });

      const searchInput = screen.getByTestId('search-input');

      act(() => {
        pressKey('a', { altKey: true });
      });

      expect(document.activeElement).not.toBe(searchInput);
    });
  });

  describe('keyboard + drawer integration', () => {
    it('should open drawer on Enter and close on Escape in sequence', async () => {
      const { store } = renderApp();

      await waitFor(() => {
        expect(screen.getByTestId('virtual-list')).toBeInTheDocument();
      });

      // Navigate down then select
      act(() => { pressKey('ArrowDown'); });
      act(() => { pressKey('ArrowDown'); });

      expect(store.getState().ui.focusIndex).toBe(2);

      act(() => {
        pressKey('Enter');
      });

      expect(store.getState().ui.drawerOpen).toBe(true);
      expect(store.getState().ui.selectedPokemonId).toBe(3); // venusaur (index 2)

      // Close with Escape
      act(() => {
        pressKey('Escape');
      });

      expect(store.getState().ui.drawerOpen).toBe(false);
      // Focus index should remain at 2
      expect(store.getState().ui.focusIndex).toBe(2);
    });
  });
});

describe('API integration with MSW', () => {
  it('should fetch and display the pokemon list from the mocked API', async () => {
    renderApp();

    await waitFor(() => {
      expect(screen.getByTestId('virtual-list')).toBeInTheDocument();
    });

    // The list should contain pokemon names from our mock data
    expect(screen.getByText('bulbasaur')).toBeInTheDocument();
    expect(screen.getByText('ivysaur')).toBeInTheDocument();
  });

  it('should show loading state initially', () => {
    renderApp();

    // Before data loads, should show loading spinner
    expect(screen.getByText('Loading Pokedex...')).toBeInTheDocument();
  });

  it('should show error state when API fails', async () => {
    server.use(
      http.get('https://pokeapi.co/api/v2/pokemon', () => {
        return new HttpResponse(null, { status: 500 });
      }),
    );

    renderApp();

    await waitFor(() => {
      expect(screen.getByText('Failed to load Pokemon data.')).toBeInTheDocument();
    });
  });

  it('should fetch pokemon detail when drawer is opened', async () => {
    const { store } = renderApp();

    await waitFor(() => {
      expect(screen.getByTestId('virtual-list')).toBeInTheDocument();
    });

    // Open drawer for bulbasaur
    act(() => {
      pressKey('Enter');
    });

    // Should show the pokemon name in the drawer
    await waitFor(() => {
      expect(screen.getByText('Bulbasaur')).toBeInTheDocument();
    });

    // #001 appears in both the list row and the drawer - use getAllByText
    const dexNumbers = screen.getAllByText('#001');
    expect(dexNumbers.length).toBeGreaterThanOrEqual(1);
  });

  it('should fetch species data and show genus', async () => {
    renderApp();

    await waitFor(() => {
      expect(screen.getByTestId('virtual-list')).toBeInTheDocument();
    });

    // Open drawer for bulbasaur
    act(() => {
      pressKey('Enter');
    });

    await waitFor(() => {
      expect(screen.getByText('Seed Pokémon')).toBeInTheDocument();
    });
  });

  it('should show drawer with selected pokemon detail after navigating and pressing Enter', async () => {
    const { store } = renderApp();

    await waitFor(() => {
      expect(screen.getByTestId('virtual-list')).toBeInTheDocument();
    });

    // Navigate to index 3 (charizard, id=6)
    act(() => { pressKey('ArrowDown'); });
    act(() => { pressKey('ArrowDown'); });
    act(() => { pressKey('ArrowDown'); });

    act(() => {
      pressKey('Enter');
    });

    expect(store.getState().ui.selectedPokemonId).toBe(6);

    // Wait for charizard data to load in the drawer
    await waitFor(() => {
      expect(screen.getByText('Charizard')).toBeInTheDocument();
    });

    // Dex number #006 should be in the drawer
    const dexNumbers = screen.getAllByText('#006');
    expect(dexNumbers.length).toBeGreaterThanOrEqual(1);
  });
});
