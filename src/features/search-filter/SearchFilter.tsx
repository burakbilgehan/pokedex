import { useState, useEffect, useCallback, type RefObject } from 'react';
import { useAppDispatch, useAppSelector } from '../../hooks/useStore';
import {
  setSearchQuery,
  toggleTypeFilter,
  setGenerationFilter,
  clearAllFilters,
} from '../../store/filterSlice';
import { TypeBadge } from '../../components/TypeBadge';
import { GENERATION_RANGES } from '../../utils/constants';
import type { PokemonTypeName, Generation } from '../../types';
import styles from './SearchFilter.module.css';

const DEBOUNCE_DELAY_MS = 300;

const ALL_TYPES: PokemonTypeName[] = [
  'normal', 'fighting', 'flying', 'poison', 'ground', 'rock',
  'bug', 'ghost', 'steel', 'fire', 'water', 'grass',
  'electric', 'psychic', 'ice', 'dragon', 'dark', 'fairy',
];

const ALL_GENERATIONS = Object.entries(GENERATION_RANGES).map(
  ([key, value]) => ({
    id: Number(key) as Generation,
    label: value.label,
  })
);

interface SearchFilterProps {
  searchInputRef?: RefObject<HTMLInputElement | null>;
}

export function SearchFilter({ searchInputRef }: SearchFilterProps) {
  const dispatch = useAppDispatch();
  const { searchQuery, selectedTypes, selectedGeneration } = useAppSelector(
    (state) => state.filter
  );

  const [localQuery, setLocalQuery] = useState(searchQuery);
  const [typesSectionOpen, setTypesSectionOpen] = useState(false);
  const [genSectionOpen, setGenSectionOpen] = useState(false);

  // Sync local query from store (e.g., when clearAllFilters resets it)
  useEffect(() => {
    setLocalQuery(searchQuery);
  }, [searchQuery]);

  // Debounced dispatch of search query
  useEffect(() => {
    const timer = setTimeout(() => {
      if (localQuery !== searchQuery) {
        dispatch(setSearchQuery(localQuery));
      }
    }, DEBOUNCE_DELAY_MS);

    return () => clearTimeout(timer);
  }, [localQuery, searchQuery, dispatch]);

  const handleSearchChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      setLocalQuery(event.target.value);
    },
    []
  );

  const handleTypeToggle = useCallback(
    (type: PokemonTypeName) => {
      dispatch(toggleTypeFilter(type));
    },
    [dispatch]
  );

  const handleGenerationSelect = useCallback(
    (gen: number) => {
      // Toggle: clicking the already-selected generation deselects it
      dispatch(setGenerationFilter(selectedGeneration === gen ? null : gen));
    },
    [dispatch, selectedGeneration]
  );

  const handleClearAll = useCallback(() => {
    dispatch(clearAllFilters());
  }, [dispatch]);

  const hasActiveFilters =
    searchQuery.length > 0 ||
    selectedTypes.length > 0 ||
    selectedGeneration !== null;

  const activeFilterCount =
    (searchQuery.length > 0 ? 1 : 0) +
    selectedTypes.length +
    (selectedGeneration !== null ? 1 : 0);

  return (
    <div className={styles.container} data-testid="search-filter">
      {/* Search Input */}
      <div className={styles.searchWrapper}>
        <span className={styles.searchIcon} aria-hidden="true">
          ▶
        </span>
        <input
          ref={searchInputRef}
          className={styles.searchInput}
          type="text"
          placeholder="Search by name or #..."
          value={localQuery}
          onChange={handleSearchChange}
          aria-label="Search Pokemon"
          data-testid="search-input"
        />
      </div>

      {/* Filter Sections */}
      <div className={styles.filterSections}>
        {/* Type Filter Section */}
        <div className={styles.section}>
          <button
            className={`${styles.sectionToggle} ${
              selectedTypes.length > 0 ? styles.sectionToggleActive : ''
            }`}
            onClick={() => setTypesSectionOpen((prev) => !prev)}
            type="button"
            aria-expanded={typesSectionOpen}
            data-testid="type-section-toggle"
          >
            <span
              className={`${styles.chevron} ${
                typesSectionOpen ? styles.chevronOpen : ''
              }`}
            >
              ▶
            </span>
            TYPE
            {selectedTypes.length > 0 && (
              <span className={styles.activeCount}>
                {selectedTypes.length}
              </span>
            )}
          </button>
          <div
            className={`${styles.sectionContent} ${
              typesSectionOpen ? styles.sectionContentOpen : ''
            }`}
            data-testid="type-section-content"
          >
            <div className={styles.typeGrid}>
              {ALL_TYPES.map((type) => (
                <TypeBadge
                  key={type}
                  type={type}
                  selected={
                    selectedTypes.length === 0
                      ? undefined
                      : selectedTypes.includes(type)
                  }
                  onClick={() => handleTypeToggle(type)}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Generation Filter Section */}
        <div className={styles.section}>
          <button
            className={`${styles.sectionToggle} ${
              selectedGeneration !== null ? styles.sectionToggleActive : ''
            }`}
            onClick={() => setGenSectionOpen((prev) => !prev)}
            type="button"
            aria-expanded={genSectionOpen}
            data-testid="gen-section-toggle"
          >
            <span
              className={`${styles.chevron} ${
                genSectionOpen ? styles.chevronOpen : ''
              }`}
            >
              ▶
            </span>
            GEN
            {selectedGeneration !== null && (
              <span className={styles.activeCount}>1</span>
            )}
          </button>
          <div
            className={`${styles.sectionContent} ${
              genSectionOpen ? styles.sectionContentOpen : ''
            }`}
            data-testid="gen-section-content"
          >
            <div className={styles.genGrid}>
              {ALL_GENERATIONS.map(({ id, label }) => (
                <button
                  key={id}
                  className={`${styles.genButton} ${
                    selectedGeneration === id ? styles.genButtonActive : ''
                  }`}
                  onClick={() => handleGenerationSelect(id)}
                  type="button"
                  aria-pressed={selectedGeneration === id}
                  data-testid={`gen-button-${id}`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Actions Row */}
      <div className={styles.actionsRow}>
        <span className={styles.filterSummary}>
          {hasActiveFilters
            ? `${activeFilterCount} filter${activeFilterCount !== 1 ? 's' : ''} active`
            : 'No filters'}
        </span>
        <button
          className={styles.clearButton}
          onClick={handleClearAll}
          type="button"
          disabled={!hasActiveFilters}
          data-testid="clear-all-button"
        >
          Clear All
        </button>
      </div>
    </div>
  );
}
