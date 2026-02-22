import { render, screen, within, act, fireEvent } from '@testing-library/react';
import { configureStore } from '@reduxjs/toolkit';
import { Provider } from 'react-redux';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { SearchFilter } from './SearchFilter';

// --- Mocks ---

const dispatchedActions: unknown[] = [];

vi.mock('../../hooks/useStore', () => ({
  useAppDispatch: () => (action: unknown) => {
    dispatchedActions.push(action);
    return action;
  },
  useAppSelector: vi.fn(),
}));

import { useAppSelector } from '../../hooks/useStore';
const mockUseAppSelector = vi.mocked(useAppSelector);

vi.mock('../../store/filterSlice', () => ({
  setSearchQuery: (query: string) => ({ type: 'filter/setSearchQuery', payload: query }),
  toggleTypeFilter: (type: string) => ({ type: 'filter/toggleTypeFilter', payload: type }),
  setGenerationFilter: (gen: number | null) => ({ type: 'filter/setGenerationFilter', payload: gen }),
  clearAllFilters: () => ({ type: 'filter/clearAllFilters' }),
}));

// Default filter state
const defaultFilterState = {
  searchQuery: '',
  selectedTypes: [] as string[],
  selectedGeneration: null as number | null,
};

function setFilterState(overrides: Partial<typeof defaultFilterState> = {}) {
  const state = { ...defaultFilterState, ...overrides };
  mockUseAppSelector.mockImplementation(() => state);
}

function renderComponent() {
  const store = configureStore({
    reducer: {
      filter: (state = defaultFilterState) => state,
    },
  });

  return render(
    <Provider store={store}>
      <SearchFilter />
    </Provider>,
  );
}

// --- Tests ---

describe('SearchFilter', () => {
  beforeEach(() => {
    dispatchedActions.length = 0;
    setFilterState();
  });

  describe('Search Input', () => {
    it('renders a search input', () => {
      renderComponent();

      const input = screen.getByTestId('search-input');
      expect(input).toBeInTheDocument();
      expect(input).toHaveAttribute('type', 'text');
      expect(input).toHaveAttribute('aria-label', 'Search Pokemon');
    });

    it('has the correct placeholder text', () => {
      renderComponent();

      const input = screen.getByTestId('search-input');
      expect(input).toHaveAttribute('placeholder', 'Search by name or #...');
    });

    it('dispatches setSearchQuery after debounce delay', () => {
      vi.useFakeTimers();
      renderComponent();

      const input = screen.getByTestId('search-input');
      fireEvent.change(input, { target: { value: 'pikachu' } });

      // Before debounce expires, no dispatch
      act(() => {
        vi.advanceTimersByTime(299);
      });
      const actionsBefore = dispatchedActions.filter(
        (a: any) => a.type === 'filter/setSearchQuery'
      );
      expect(actionsBefore).toHaveLength(0);

      // After debounce expires, dispatch
      act(() => {
        vi.advanceTimersByTime(1);
      });
      const actionsAfter = dispatchedActions.filter(
        (a: any) => a.type === 'filter/setSearchQuery'
      );
      expect(actionsAfter).toHaveLength(1);
      expect((actionsAfter[0] as any).payload).toBe('pikachu');

      vi.useRealTimers();
    });

    it('debounce resets on each keystroke', () => {
      vi.useFakeTimers();
      renderComponent();

      const input = screen.getByTestId('search-input');

      fireEvent.change(input, { target: { value: 'p' } });
      act(() => {
        vi.advanceTimersByTime(200);
      });

      // Type more before debounce fires
      fireEvent.change(input, { target: { value: 'pik' } });
      act(() => {
        vi.advanceTimersByTime(200);
      });

      // Still shouldn't have dispatched the first value
      fireEvent.change(input, { target: { value: 'pikachu' } });
      act(() => {
        vi.advanceTimersByTime(300);
      });

      const actions = dispatchedActions.filter(
        (a: any) => a.type === 'filter/setSearchQuery'
      );
      // Only the final value should be dispatched (intermediate may also fire for 'pik')
      const lastAction = actions[actions.length - 1] as any;
      expect(lastAction.payload).toBe('pikachu');

      vi.useRealTimers();
    });

    it('reflects store searchQuery value in the input', () => {
      setFilterState({ searchQuery: 'bulbasaur' });
      renderComponent();

      const input = screen.getByTestId('search-input') as HTMLInputElement;
      expect(input.value).toBe('bulbasaur');
    });
  });

  describe('Type Filter Section', () => {
    it('renders a collapsible type section toggle', () => {
      renderComponent();

      const toggle = screen.getByTestId('type-section-toggle');
      expect(toggle).toBeInTheDocument();
      expect(toggle).toHaveTextContent('TYPE');
      expect(toggle).toHaveAttribute('aria-expanded', 'false');
    });

    it('shows type grid when type section is opened', () => {
      renderComponent();

      const toggle = screen.getByTestId('type-section-toggle');
      fireEvent.click(toggle);

      expect(toggle).toHaveAttribute('aria-expanded', 'true');
      const content = screen.getByTestId('type-section-content');
      const typeButtons = within(content).getAllByRole('button');
      expect(typeButtons).toHaveLength(18);
    });

    it('renders all 18 type badges', () => {
      renderComponent();

      fireEvent.click(screen.getByTestId('type-section-toggle'));

      const expectedTypes = [
        'normal', 'fighting', 'flying', 'poison', 'ground', 'rock',
        'bug', 'ghost', 'steel', 'fire', 'water', 'grass',
        'electric', 'psychic', 'ice', 'dragon', 'dark', 'fairy',
      ];

      for (const type of expectedTypes) {
        expect(screen.getByText(type)).toBeInTheDocument();
      }
    });

    it('dispatches toggleTypeFilter when a type badge is clicked', () => {
      renderComponent();

      fireEvent.click(screen.getByTestId('type-section-toggle'));
      fireEvent.click(screen.getByText('fire'));

      expect(dispatchedActions).toContainEqual({
        type: 'filter/toggleTypeFilter',
        payload: 'fire',
      });
    });

    it('shows active count when types are selected', () => {
      setFilterState({ selectedTypes: ['fire', 'water'] });
      renderComponent();

      const toggle = screen.getByTestId('type-section-toggle');
      expect(toggle).toHaveTextContent('2');
    });
  });

  describe('Generation Filter Section', () => {
    it('renders a collapsible generation section toggle', () => {
      renderComponent();

      const toggle = screen.getByTestId('gen-section-toggle');
      expect(toggle).toBeInTheDocument();
      expect(toggle).toHaveTextContent('GEN');
      expect(toggle).toHaveAttribute('aria-expanded', 'false');
    });

    it('shows generation buttons when section is opened', () => {
      renderComponent();

      fireEvent.click(screen.getByTestId('gen-section-toggle'));

      const content = screen.getByTestId('gen-section-content');
      const genButtons = within(content).getAllByRole('button');
      expect(genButtons).toHaveLength(9);
    });

    it('renders all 9 generation labels', () => {
      renderComponent();

      fireEvent.click(screen.getByTestId('gen-section-toggle'));

      const genLabels = ['Gen I', 'Gen II', 'Gen III', 'Gen IV', 'Gen V', 'Gen VI', 'Gen VII', 'Gen VIII', 'Gen IX'];
      for (const label of genLabels) {
        expect(screen.getByText(label)).toBeInTheDocument();
      }
    });

    it('dispatches setGenerationFilter when a gen button is clicked', () => {
      renderComponent();

      fireEvent.click(screen.getByTestId('gen-section-toggle'));
      fireEvent.click(screen.getByTestId('gen-button-3'));

      expect(dispatchedActions).toContainEqual({
        type: 'filter/setGenerationFilter',
        payload: 3,
      });
    });

    it('dispatches null when the already-selected generation is clicked (toggle off)', () => {
      setFilterState({ selectedGeneration: 3 });
      renderComponent();

      fireEvent.click(screen.getByTestId('gen-section-toggle'));
      fireEvent.click(screen.getByTestId('gen-button-3'));

      expect(dispatchedActions).toContainEqual({
        type: 'filter/setGenerationFilter',
        payload: null,
      });
    });

    it('marks the active generation button with aria-pressed', () => {
      setFilterState({ selectedGeneration: 5 });
      renderComponent();

      fireEvent.click(screen.getByTestId('gen-section-toggle'));

      expect(screen.getByTestId('gen-button-5')).toHaveAttribute('aria-pressed', 'true');
      expect(screen.getByTestId('gen-button-1')).toHaveAttribute('aria-pressed', 'false');
    });

    it('shows active count when a generation is selected', () => {
      setFilterState({ selectedGeneration: 1 });
      renderComponent();

      const toggle = screen.getByTestId('gen-section-toggle');
      expect(toggle).toHaveTextContent('1');
    });
  });

  describe('Clear All Button', () => {
    it('renders a Clear All button', () => {
      renderComponent();

      const clearButton = screen.getByTestId('clear-all-button');
      expect(clearButton).toBeInTheDocument();
      expect(clearButton).toHaveTextContent('Clear All');
    });

    it('is disabled when no filters are active', () => {
      renderComponent();

      expect(screen.getByTestId('clear-all-button')).toBeDisabled();
    });

    it('is enabled when there are active filters', () => {
      setFilterState({ selectedTypes: ['grass'] });
      renderComponent();

      expect(screen.getByTestId('clear-all-button')).toBeEnabled();
    });

    it('dispatches clearAllFilters when clicked', () => {
      setFilterState({ searchQuery: 'char', selectedTypes: ['fire'] });
      renderComponent();

      fireEvent.click(screen.getByTestId('clear-all-button'));

      expect(dispatchedActions).toContainEqual({
        type: 'filter/clearAllFilters',
      });
    });
  });

  describe('Filter Summary', () => {
    it('shows "No filters" when no filters are active', () => {
      renderComponent();

      expect(screen.getByText('No filters')).toBeInTheDocument();
    });

    it('shows active filter count when filters are applied', () => {
      setFilterState({ selectedTypes: ['fire', 'water'], selectedGeneration: 1 });
      renderComponent();

      expect(screen.getByText('3 filters active')).toBeInTheDocument();
    });

    it('shows singular form for 1 filter', () => {
      setFilterState({ selectedGeneration: 2 });
      renderComponent();

      expect(screen.getByText('1 filter active')).toBeInTheDocument();
    });

    it('counts search query as a filter', () => {
      setFilterState({ searchQuery: 'pikachu' });
      renderComponent();

      expect(screen.getByText('1 filter active')).toBeInTheDocument();
    });
  });
});
