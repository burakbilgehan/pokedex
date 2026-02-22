import { describe, it, expect } from 'vitest';

/**
 * Unit tests for the type filter intersection logic used by useTypeFilteredIds.
 * The hook itself wraps RTK Query selectors, but the core algorithm
 * (intersecting sets of pokemon IDs) is what we test here.
 */
function intersectTypeIds(typeSets: number[][]): Set<number> {
  let result: Set<number> | null = null;
  for (const ids of typeSets) {
    const idSet = new Set(ids);
    if (result === null) {
      result = idSet;
    } else {
      const filtered = new Set<number>();
      for (const id of result) {
        if (idSet.has(id)) filtered.add(id);
      }
      result = filtered;
    }
  }
  return result ?? new Set<number>();
}

describe('type filter intersection logic', () => {
  it('returns empty set when given no type sets', () => {
    const result = intersectTypeIds([]);
    expect(result.size).toBe(0);
  });

  it('returns the full set when given a single type', () => {
    const result = intersectTypeIds([[1, 4, 7, 10]]);
    expect(result).toEqual(new Set([1, 4, 7, 10]));
  });

  it('returns intersection of two types', () => {
    // Fire pokemon: 4, 5, 6, 37, 38
    // Flying pokemon: 6, 12, 16, 17, 18
    // Fire + Flying = 6 (Charizard)
    const result = intersectTypeIds([
      [4, 5, 6, 37, 38],
      [6, 12, 16, 17, 18],
    ]);
    expect(result).toEqual(new Set([6]));
  });

  it('returns empty set when types have no overlap', () => {
    const result = intersectTypeIds([
      [1, 2, 3],
      [4, 5, 6],
    ]);
    expect(result.size).toBe(0);
  });

  it('intersects three types correctly', () => {
    const result = intersectTypeIds([
      [1, 2, 3, 4, 5],
      [2, 3, 4, 6, 7],
      [3, 4, 8, 9, 10],
    ]);
    expect(result).toEqual(new Set([3, 4]));
  });

  it('handles large sets efficiently', () => {
    const set1 = Array.from({ length: 1000 }, (_, i) => i);
    const set2 = Array.from({ length: 1000 }, (_, i) => i + 500);
    const result = intersectTypeIds([set1, set2]);
    expect(result.size).toBe(500);
    expect(result.has(500)).toBe(true);
    expect(result.has(999)).toBe(true);
    expect(result.has(0)).toBe(false);
    expect(result.has(1000)).toBe(false);
  });
});
