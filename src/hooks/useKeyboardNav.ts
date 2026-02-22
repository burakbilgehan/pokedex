import { useEffect, useCallback } from 'react';
import { useAppDispatch, useAppSelector } from './useStore';
import { setFocusIndex, selectPokemon, closeDrawer } from '../store/uiSlice';

interface UseKeyboardNavOptions {
  listLength: number;
  enabled?: boolean;
}

export function useKeyboardNav({ listLength, enabled = true }: UseKeyboardNavOptions) {
  const dispatch = useAppDispatch();
  const { focusIndex, drawerOpen } = useAppSelector((s) => s.ui);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (!enabled) return;

      // Don't capture when typing in an input
      const target = e.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') return;

      switch (e.key) {
        case 'ArrowUp': {
          e.preventDefault();
          const newIndex = Math.max(0, focusIndex - 1);
          dispatch(setFocusIndex(newIndex));
          break;
        }
        case 'ArrowDown': {
          e.preventDefault();
          const newIndex = Math.min(listLength - 1, focusIndex + 1);
          dispatch(setFocusIndex(newIndex));
          break;
        }
        case 'Enter': {
          // Handled by parent - this hook only manages focus
          // The list component reads focusIndex to determine which pokemon to open
          break;
        }
        case 'Escape': {
          if (drawerOpen) {
            e.preventDefault();
            dispatch(closeDrawer());
          }
          break;
        }
      }
    },
    [enabled, focusIndex, listLength, drawerOpen, dispatch]
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  // Return a function to select the currently focused pokemon
  const selectFocused = useCallback(
    (pokemonId: number) => {
      dispatch(selectPokemon(pokemonId));
    },
    [dispatch]
  );

  return { focusIndex, selectFocused };
}
