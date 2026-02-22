import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { useAppSelector } from './useStore';
import { pokemonApi } from '../store/pokemonApi';
import type { RootState } from '../store';

/**
 * Returns a Set of pokemon IDs that match ALL selected types,
 * or null if no type filter is active.
 *
 * Uses RTK Query's `select` to read cached type data from the store
 * without violating the rules of hooks (no loops).
 */
export function useTypeFilteredIds(): Set<number> | null {
  const selectedTypes = useAppSelector((s) => s.filter.selectedTypes);

  const typeResults = useSelector((state: RootState) => {
    if (selectedTypes.length === 0) return null;
    return selectedTypes.map((type) =>
      pokemonApi.endpoints.getTypeDetail.select(type)(state)
    );
  });

  return useMemo(() => {
    if (!typeResults || selectedTypes.length === 0) return null;

    // If any query hasn't loaded yet, return empty set (show nothing while loading)
    const allLoaded = typeResults.every((r) => r.data !== undefined);
    if (!allLoaded) return new Set<number>();

    // Intersect: pokemon must have ALL selected types
    let resultSet: Set<number> | null = null;
    for (const queryResult of typeResults) {
      const ids = new Set(queryResult.data!);
      if (resultSet === null) {
        resultSet = ids;
      } else {
        const filtered = new Set<number>();
        for (const id of resultSet) {
          if (ids.has(id)) filtered.add(id);
        }
        resultSet = filtered;
      }
    }

    return resultSet ?? new Set<number>();
  }, [typeResults, selectedTypes]);
}
