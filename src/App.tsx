import { useEffect, useCallback, useMemo, useRef } from 'react';
import { useAppSelector, useAppDispatch } from './hooks/useStore';
import { useTypeFilteredIds } from './hooks/useTypeFilter';
import { setFocusIndex, selectPokemon, closeDrawer, toggleTheme, setListLayout } from './store/uiSlice';
import { useGetAllPokemonQuery, pokemonApi } from './store/pokemonApi';
import { PokemonList } from './features/pokemon-list';
import { PokemonDetail } from './features/pokemon-detail';
import { SearchFilter } from './features/search-filter';
import { formatDexNumber } from './utils/pokemon';
import './App.css';

function App() {
  const dispatch = useAppDispatch();
  const { drawerOpen, focusIndex, selectedPokemonId, theme, listLayout } = useAppSelector((s) => s.ui);
  const { searchQuery, selectedGeneration, selectedTypes } = useAppSelector((s) => s.filter);
  const { data: allPokemon } = useGetAllPokemonQuery();

  // Trigger type detail queries when types are selected
  useEffect(() => {
    for (const type of selectedTypes) {
      dispatch(pokemonApi.endpoints.getTypeDetail.initiate(type));
    }
  }, [selectedTypes, dispatch]);

  // Sync theme to document
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
  }, [theme]);

  const typeFilteredIds = useTypeFilteredIds();

  // Compute filtered list (same logic as PokemonList) so keyboard nav knows the length
  const filteredPokemon = useMemo(() => {
    if (!allPokemon) return [];
    let filtered = allPokemon;

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          formatDexNumber(p.id).includes(q) ||
          String(p.id) === q
      );
    }

    if (selectedGeneration !== null) {
      const genRanges: Record<number, [number, number]> = {
        1: [1, 151], 2: [152, 251], 3: [252, 386], 4: [387, 493],
        5: [494, 649], 6: [650, 721], 7: [722, 809], 8: [810, 905], 9: [906, 1025],
      };
      const range = genRanges[selectedGeneration];
      if (range) {
        filtered = filtered.filter((p) => p.id >= range[0] && p.id <= range[1]);
      }
    }

    if (typeFilteredIds !== null) {
      filtered = filtered.filter((p) => typeFilteredIds.has(p.id));
    }

    return filtered;
  }, [allPokemon, searchQuery, selectedGeneration, typeFilteredIds]);

  // Ref for search input auto-focus
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Keyboard navigation
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') return;

      switch (e.key) {
        case 'ArrowUp': {
          e.preventDefault();
          dispatch(setFocusIndex(Math.max(0, focusIndex - 1)));
          break;
        }
        case 'ArrowDown': {
          e.preventDefault();
          dispatch(setFocusIndex(Math.min(filteredPokemon.length - 1, focusIndex + 1)));
          break;
        }
        case 'Enter': {
          e.preventDefault();
          const pokemon = filteredPokemon[focusIndex];
          if (pokemon) {
            dispatch(selectPokemon(pokemon.id));
          }
          break;
        }
        case 'Escape': {
          if (drawerOpen) {
            e.preventDefault();
            dispatch(closeDrawer());
          }
          break;
        }
        default: {
          // Auto-focus search when typing a letter or digit
          if (e.key.length === 1 && /^[a-zA-Z0-9#]$/.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) {
            const input = searchInputRef.current ?? document.querySelector<HTMLInputElement>('[data-testid="search-input"]');
            if (input) {
              input.focus();
              // Don't preventDefault — let the character appear in the input
            }
          }
          break;
        }
      }
    },
    [dispatch, focusIndex, filteredPokemon, drawerOpen]
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  // Reset focus when filters change
  useEffect(() => {
    dispatch(setFocusIndex(0));
  }, [searchQuery, selectedGeneration, selectedTypes, dispatch]);

  return (
    <div className="app">
      <header className="header">
        <div className="headerTop">
          <h1 className="title">POKEDEX</h1>
          <div className="headerRight">
            <span className="subtitle">Diamond / Pearl Edition</span>
            <div className="layoutToggleGroup">
              <button
                type="button"
                className={`layoutToggle ${listLayout === 'compact' ? 'layoutToggleActive' : ''}`}
                onClick={() => dispatch(setListLayout('compact'))}
                aria-label="Compact layout"
                title="Compact"
              >
                {'\u2261'}
              </button>
              <button
                type="button"
                className={`layoutToggle ${listLayout === 'comfortable' ? 'layoutToggleActive' : ''}`}
                onClick={() => dispatch(setListLayout('comfortable'))}
                aria-label="Comfortable layout"
                title="Comfortable"
              >
                {'\u2630'}
              </button>
              <button
                type="button"
                className={`layoutToggle ${listLayout === 'grid' ? 'layoutToggleActive' : ''}`}
                onClick={() => dispatch(setListLayout('grid'))}
                aria-label="Grid layout"
                title="Grid"
              >
                {'\u229E'}
              </button>
            </div>
            <button
              type="button"
              className="themeToggle"
              onClick={() => dispatch(toggleTheme())}
              aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
            >
              {theme === 'light' ? '\u263E' : '\u2600'}
            </button>
          </div>
        </div>
        <SearchFilter searchInputRef={searchInputRef} />
      </header>
      <main className="main">
        <div className={`listArea ${drawerOpen ? 'listAreaWithDrawer' : ''}`}>
          <PokemonList />
        </div>
        {drawerOpen && selectedPokemonId !== null && (
          <>
            <div
              className="drawerBackdrop"
              onClick={() => dispatch(closeDrawer())}
              aria-hidden="true"
            />
            <div className="drawerArea">
              <PokemonDetail />
            </div>
          </>
        )}
      </main>
    </div>
  );
}

export default App;
