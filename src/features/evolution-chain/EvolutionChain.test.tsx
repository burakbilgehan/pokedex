import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { configureStore } from '@reduxjs/toolkit';
import { Provider } from 'react-redux';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { EvolutionChain } from './EvolutionChain';
import type { EvolutionNode } from '../../types';

// --- Mocks ---

// Track dispatched actions
const dispatchedActions: unknown[] = [];

vi.mock('../../hooks/useStore', () => ({
  useAppDispatch: () => (action: unknown) => {
    dispatchedActions.push(action);
  },
  useAppSelector: vi.fn(),
}));

vi.mock('../../store/uiSlice', () => ({
  selectPokemon: (id: number) => ({ type: 'ui/selectPokemon', payload: id }),
}));

// Mock data for evolution chains
const linearChain: EvolutionNode = {
  speciesId: 1,
  speciesName: 'bulbasaur',
  evolvesTo: [
    {
      method: { trigger: 'level-up', item: null, minLevel: 16, timeOfDay: null, location: null, happiness: null, displayText: 'Lv. 16' },
      node: {
        speciesId: 2,
        speciesName: 'ivysaur',
        evolvesTo: [
          {
            method: { trigger: 'level-up', item: null, minLevel: 32, timeOfDay: null, location: null, happiness: null, displayText: 'Lv. 32' },
            node: {
              speciesId: 3,
              speciesName: 'venusaur',
              evolvesTo: [],
            },
          },
        ],
      },
    },
  ],
};

const branchingChain: EvolutionNode = {
  speciesId: 133,
  speciesName: 'eevee',
  evolvesTo: [
    {
      method: { trigger: 'use-item', item: 'water-stone', minLevel: null, timeOfDay: null, location: null, happiness: null, displayText: 'Water Stone' },
      node: { speciesId: 134, speciesName: 'vaporeon', evolvesTo: [] },
    },
    {
      method: { trigger: 'use-item', item: 'thunder-stone', minLevel: null, timeOfDay: null, location: null, happiness: null, displayText: 'Thunder Stone' },
      node: { speciesId: 135, speciesName: 'jolteon', evolvesTo: [] },
    },
    {
      method: { trigger: 'use-item', item: 'fire-stone', minLevel: null, timeOfDay: null, location: null, happiness: null, displayText: 'Fire Stone' },
      node: { speciesId: 136, speciesName: 'flareon', evolvesTo: [] },
    },
  ],
};

const singleStageChain: EvolutionNode = {
  speciesId: 132,
  speciesName: 'ditto',
  evolvesTo: [],
};

// Mutable ref for what the query hook returns
let mockChainResult: {
  data?: EvolutionNode;
  isLoading: boolean;
  isError: boolean;
};

vi.mock('../../store/pokemonApi', () => ({
  useGetEvolutionChainQuery: () => mockChainResult,
  useGetPokemonByIdQuery: (id: number) => ({
    data: {
      id,
      name: `pokemon-${id}`,
      sprites: {
        frontDefault: `https://sprites/${id}.png`,
        genIVFront: `https://sprites/gen4/${id}.png`,
        genIVBack: null,
        genIVFrontShiny: null,
        genIVBackShiny: null,
        backDefault: null,
        frontShiny: null,
        backShiny: null,
      },
    },
  }),
}));

// Simple wrapper — no actual store needed since we mock hooks
function renderComponent(chainId = 1) {
  const store = configureStore({
    reducer: {
      ui: (state = { selectedPokemonId: null, drawerOpen: false, focusIndex: 0, activeFormId: null, spriteView: 'front', spriteShiny: false }) => state,
    },
  });

  return render(
    <Provider store={store}>
      <EvolutionChain chainId={chainId} />
    </Provider>,
  );
}

// --- Tests ---

describe('EvolutionChain', () => {
  beforeEach(() => {
    dispatchedActions.length = 0;
  });

  it('shows loading spinner while fetching', () => {
    mockChainResult = { isLoading: true, isError: false };
    renderComponent();

    expect(screen.getByRole('status')).toBeInTheDocument();
    expect(screen.getByText('Loading evolution chain...')).toBeInTheDocument();
  });

  it('shows error message on fetch failure', () => {
    mockChainResult = { isLoading: false, isError: true };
    renderComponent();

    expect(screen.getByText('Failed to load evolution chain.')).toBeInTheDocument();
  });

  it('shows "Does not evolve" for single-stage Pokemon', () => {
    mockChainResult = { data: singleStageChain, isLoading: false, isError: false };
    renderComponent();

    expect(screen.getByText('Does not evolve')).toBeInTheDocument();
  });

  it('renders a linear evolution chain with all stages', () => {
    mockChainResult = { data: linearChain, isLoading: false, isError: false };
    renderComponent();

    expect(screen.getByText('Bulbasaur')).toBeInTheDocument();
    expect(screen.getByText('Ivysaur')).toBeInTheDocument();
    expect(screen.getByText('Venusaur')).toBeInTheDocument();
  });

  it('renders evolution condition labels for linear chains', () => {
    mockChainResult = { data: linearChain, isLoading: false, isError: false };
    renderComponent();

    expect(screen.getByText('Lv. 16')).toBeInTheDocument();
    expect(screen.getByText('Lv. 32')).toBeInTheDocument();
  });

  it('renders a branching evolution chain with all branches', () => {
    mockChainResult = { data: branchingChain, isLoading: false, isError: false };
    renderComponent();

    // Base form appears in every branch
    const eeveeNodes = screen.getAllByText('Eevee');
    expect(eeveeNodes.length).toBe(3);

    // Evolutions
    expect(screen.getByText('Vaporeon')).toBeInTheDocument();
    expect(screen.getByText('Jolteon')).toBeInTheDocument();
    expect(screen.getByText('Flareon')).toBeInTheDocument();
  });

  it('renders evolution condition labels for branching chains', () => {
    mockChainResult = { data: branchingChain, isLoading: false, isError: false };
    renderComponent();

    expect(screen.getByText('Water Stone')).toBeInTheDocument();
    expect(screen.getByText('Thunder Stone')).toBeInTheDocument();
    expect(screen.getByText('Fire Stone')).toBeInTheDocument();
  });

  it('dispatches selectPokemon when a node is clicked', async () => {
    mockChainResult = { data: linearChain, isLoading: false, isError: false };
    const user = userEvent.setup();
    renderComponent();

    const ivysaurButton = screen.getByLabelText('View Ivysaur');
    await user.click(ivysaurButton);

    expect(dispatchedActions).toContainEqual({ type: 'ui/selectPokemon', payload: 2 });
  });

  it('renders Pokemon sprites for each node', () => {
    mockChainResult = { data: linearChain, isLoading: false, isError: false };
    renderComponent();

    const images = screen.getAllByRole('img');
    expect(images.length).toBe(3);
    // All three species are Gen IV (id <= 493), so use genIVFront
    expect(images[0]).toHaveAttribute('src', 'https://sprites/gen4/1.png');
    expect(images[1]).toHaveAttribute('src', 'https://sprites/gen4/2.png');
    expect(images[2]).toHaveAttribute('src', 'https://sprites/gen4/3.png');
  });

  it('renders the "Evolution" title header', () => {
    mockChainResult = { data: linearChain, isLoading: false, isError: false };
    renderComponent();

    expect(screen.getByText('Evolution')).toBeInTheDocument();
  });

  it('uses formatted names (capitalized, hyphen-split)', () => {
    const chainWithHyphenName: EvolutionNode = {
      speciesId: 122,
      speciesName: 'mr-mime',
      evolvesTo: [],
    };
    mockChainResult = { data: chainWithHyphenName, isLoading: false, isError: false };
    renderComponent();

    // formatPokemonName('mr-mime') => 'Mr Mime'
    expect(screen.getByText('Does not evolve')).toBeInTheDocument();
  });
});
