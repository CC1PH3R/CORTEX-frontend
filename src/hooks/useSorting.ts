import { useState, useMemo } from 'react';

type SortDirection = 'asc' | 'desc';

export default function useSorting<T extends object>(data: T[], initialSortKey = '', initialDirection: SortDirection = 'asc') {
  const [sortKey, setSortKey] = useState(initialSortKey);
  const [sortDirection, setSortDirection] = useState<SortDirection>(initialDirection);

  const sortedData = useMemo(() => {
    if (!sortKey || !data) return data;

    const sorted = [...data].sort((a, b) => {
      let aValue: unknown = (a as Record<string, unknown>)[sortKey];
      let bValue: unknown = (b as Record<string, unknown>)[sortKey];

      if (sortKey.includes('.')) {
        const keys = sortKey.split('.');
        aValue = keys.reduce<unknown>((obj, key) => (obj as Record<string, unknown>)?.[key], a);
        bValue = keys.reduce<unknown>((obj, key) => (obj as Record<string, unknown>)?.[key], b);
      }

      if (aValue == null) return 1;
      if (bValue == null) return -1;

      if (typeof aValue === 'string' && typeof bValue === 'string') {
        const aLower = aValue.toLowerCase();
        const bLower = bValue.toLowerCase();
        if (aLower < bLower) return sortDirection === 'asc' ? -1 : 1;
        if (aLower > bLower) return sortDirection === 'asc' ? 1 : -1;
        return 0;
      }

      if (aValue < (bValue as typeof aValue)) return sortDirection === 'asc' ? -1 : 1;
      if (aValue > (bValue as typeof aValue)) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });

    return sorted;
  }, [data, sortKey, sortDirection]);

  const handleSort = (key: string) => {
    if (sortKey === key) {
      setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortKey(key);
      setSortDirection('asc');
    }
  };

  const setSort = (key: string, direction: SortDirection) => {
    setSortKey(key);
    setSortDirection(direction);
  };

  const resetSort = () => {
    setSortKey(initialSortKey);
    setSortDirection(initialDirection);
  };

  return {
    sortedData,
    sortKey,
    sortDirection,
    handleSort,
    setSort,
    resetSort
  };
}
