import { useState, useMemo } from 'react';

export default function useSearch<T extends object>(data: T[], searchKeys: string[] = []) {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredData = useMemo(() => {
    if (!searchTerm || !data) return data;

    const term = searchTerm.toLowerCase().trim();

    return data.filter(item => {
      if (searchKeys.length === 0) {
        return Object.values(item).some(value => {
          if (typeof value === 'string') {
            return value.toLowerCase().includes(term);
          }
          if (typeof value === 'number') {
            return value.toString().includes(term);
          }
          return false;
        });
      }

      return searchKeys.some(key => {
        let value: unknown = (item as Record<string, unknown>)[key];

        if (key.includes('.')) {
          const keys = key.split('.');
          value = keys.reduce<unknown>((obj, k) => (obj as Record<string, unknown>)?.[k], item);
        }

        if (value == null) return false;

        if (typeof value === 'string') {
          return value.toLowerCase().includes(term);
        }

        if (typeof value === 'number') {
          return value.toString().includes(term);
        }

        return false;
      });
    });
  }, [data, searchTerm, searchKeys]);

  const clearSearch = () => {
    setSearchTerm('');
  };

  return {
    searchTerm,
    setSearchTerm,
    clearSearch,
    filteredData,
    hasResults: filteredData?.length > 0,
    resultCount: filteredData?.length || 0
  };
}
