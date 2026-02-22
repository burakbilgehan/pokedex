import { useCallback, useEffect, useMemo, useRef } from 'react';
import { List } from 'react-window';
import type { CSSProperties, ReactElement } from 'react';
import type { ListImperativeAPI } from 'react-window';
import { useAppSelector, useAppDispatch } from '../../hooks/useStore';
import { useTypeFilteredIds } from '../../hooks/useTypeFilter';
import { selectPokemon, setFocusIndex } from '../../store/uiSlice';
import { useGetAllPokemonQuery, useGetPokemonByIdQuery } from '../../store/pokemonApi';
import { Sprite } from '../../components/Sprite';
import { TypeBadge } from '../../components/TypeBadge';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { ErrorMessage } from '../../components/ErrorMessage';
import { formatDexNumber } from '../../utils/pokemon';
import type { PokemonSummary } from '../../types';
import styles from './PokemonList.module.css';

const ROW_HEIGHT_COMPACT = 40;
const ROW_HEIGHT_COMFORTABLE = 64;
const SPRITE_SIZE_COMPACT = 24;
const SPRITE_SIZE_COMFORTABLE = 48;
const SPRITE_SIZE_GRID = 80;

type ListLayout = 'compact' | 'comfortable';

interface PokemonRowProps {
  pokemon: PokemonSummary[];
  focusIndex: number;
  selectedPokemonId: number | null;
  onItemClick: (index: number, id: number) => void;
  layout: ListLayout;
}

function PokemonListRow({
  index,
  style,
  pokemon,
  focusIndex,
  selectedPokemonId,
  onItemClick,
  layout,
}: {
  index: number;
  style: CSSProperties;
  ariaAttributes: {
    'aria-posinset': number;
    'aria-setsize': number;
    role: 'listitem';
  };
} & PokemonRowProps): ReactElement | null {
  const p = pokemon[index];
  if (!p) return null;

  const isFocused = index === focusIndex;
  const isSelected = p.id === selectedPokemonId;

  const className = [
    styles.listItem,
    layout === 'compact' ? styles.listItemCompact : styles.listItemComfortable,
    isFocused ? styles.listItemFocused : '',
    isSelected ? styles.listItemSelected : '',
  ]
    .filter(Boolean)
    .join(' ');

  const spriteSize = layout === 'compact' ? SPRITE_SIZE_COMPACT : SPRITE_SIZE_COMFORTABLE;

  return (
    <div
      style={style}
      className={className}
      onClick={() => onItemClick(index, p.id)}
      role="option"
      aria-selected={isSelected}
      data-index={index}
    >
      {isFocused && <div className={styles.focusIndicator} />}
      <span className={styles.dexNumber}>{formatDexNumber(p.id)}</span>
      <div className={styles.spriteContainer}>
        <PokemonRowSprite id={p.id} name={p.name} size={spriteSize} />
      </div>
      <span className={styles.name}>{p.name}</span>
      <div className={styles.types}>
        <PokemonRowTypes id={p.id} />
      </div>
    </div>
  );
}

function PokemonRowSprite({ id, name, size }: { id: number; name: string; size: number }) {
  const { data } = useGetPokemonByIdQuery(id);
  const spriteUrl = data
    ? id <= 493
      ? data.sprites.genIVFront
      : data.sprites.frontDefault
    : null;

  return <Sprite src={spriteUrl} alt={name} size={size} />;
}

function PokemonRowTypes({ id }: { id: number }) {
  const { data } = useGetPokemonByIdQuery(id);
  if (!data) return null;

  return (
    <>
      {data.types.map((type) => (
        <TypeBadge key={type} type={type} />
      ))}
    </>
  );
}

interface PokemonGridCardProps {
  pokemon: PokemonSummary;
  index: number;
  focusIndex: number;
  selectedPokemonId: number | null;
  onItemClick: (index: number, id: number) => void;
}

function PokemonGridCard({
  pokemon,
  index,
  focusIndex,
  selectedPokemonId,
  onItemClick,
}: PokemonGridCardProps): ReactElement {
  const isFocused = index === focusIndex;
  const isSelected = pokemon.id === selectedPokemonId;

  const className = [
    styles.gridCard,
    isFocused ? styles.gridCardFocused : '',
    isSelected ? styles.gridCardSelected : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div
      className={className}
      onClick={() => onItemClick(index, pokemon.id)}
      data-index={index}
    >
      <PokemonRowSprite id={pokemon.id} name={pokemon.name} size={SPRITE_SIZE_GRID} />
      <span className={styles.gridDexNumber}>{formatDexNumber(pokemon.id)}</span>
      <span className={styles.gridName}>{pokemon.name}</span>
      <div className={styles.gridTypes}>
        <PokemonRowTypes id={pokemon.id} />
      </div>
    </div>
  );
}

export function PokemonList() {
  const dispatch = useAppDispatch();
  const { focusIndex, selectedPokemonId, listLayout } = useAppSelector((s) => s.ui);
  const { searchQuery, selectedGeneration } = useAppSelector((s) => s.filter);
  const { data: allPokemon, isLoading, isError, refetch } = useGetAllPokemonQuery();
  const listRef = useRef<ListImperativeAPI>(null);
  const gridContainerRef = useRef<HTMLDivElement>(null);
  const typeFilteredIds = useTypeFilteredIds();

  // Filter pokemon based on search/filter state
  const filteredPokemon = useMemo(() => {
    if (!allPokemon) return [];
    let filtered = allPokemon;

    // Search filter
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          formatDexNumber(p.id).includes(q) ||
          String(p.id) === q
      );
    }

    // Generation filter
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

    // Type filter
    if (typeFilteredIds !== null) {
      filtered = filtered.filter((p) => typeFilteredIds.has(p.id));
    }

    return filtered;
  }, [allPokemon, searchQuery, selectedGeneration, typeFilteredIds]);

  // Scroll to focused item in list modes
  useEffect(() => {
    if (listLayout !== 'grid') {
      listRef.current?.scrollToRow({ index: focusIndex, align: 'smart' });
    }
  }, [focusIndex, listLayout]);

  // Scroll to focused item in grid mode
  useEffect(() => {
    if (listLayout === 'grid' && gridContainerRef.current) {
      const card = gridContainerRef.current.querySelector(`[data-index="${focusIndex}"]`);
      if (card) {
        card.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }
    }
  }, [focusIndex, listLayout]);

  const handleItemClick = useCallback(
    (index: number, id: number) => {
      dispatch(setFocusIndex(index));
      dispatch(selectPokemon(id));
    },
    [dispatch]
  );

  if (isLoading) {
    return <LoadingSpinner text="Loading Pokedex..." />;
  }

  if (isError) {
    return <ErrorMessage message="Failed to load Pokemon data." onRetry={refetch} />;
  }

  if (filteredPokemon.length === 0) {
    return (
      <div className={styles.emptyState}>
        <p className={styles.emptyText}>No Pokemon found!</p>
        <p className={styles.emptyText}>Try a different search.</p>
      </div>
    );
  }

  // Grid mode: render CSS grid of cards (no virtualization)
  if (listLayout === 'grid') {
    return (
      <div className={styles.listContainer}>
        <div className={styles.gridContainer} ref={gridContainerRef}>
          {filteredPokemon.map((p, index) => (
            <PokemonGridCard
              key={p.id}
              pokemon={p}
              index={index}
              focusIndex={focusIndex}
              selectedPokemonId={selectedPokemonId}
              onItemClick={handleItemClick}
            />
          ))}
        </div>
      </div>
    );
  }

  // Compact & Comfortable: virtualized list with different row heights
  const rowHeight = listLayout === 'compact' ? ROW_HEIGHT_COMPACT : ROW_HEIGHT_COMFORTABLE;

  return (
    <div className={styles.listContainer}>
      <List<PokemonRowProps>
        listRef={listRef}
        rowCount={filteredPokemon.length}
        rowHeight={rowHeight}
        overscanCount={10}
        rowComponent={PokemonListRow}
        rowProps={{
          pokemon: filteredPokemon,
          focusIndex,
          selectedPokemonId,
          onItemClick: handleItemClick,
          layout: listLayout,
        }}
        style={{ height: '100%', width: '100%' }}
      />
    </div>
  );
}
