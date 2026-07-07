import { useEffect, useState } from 'react';
import { Search, X } from 'lucide-react';
import useDebounce from '@/hooks/useDebounce';

interface SearchInputProps {
  value: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement> | { target: { value: string } }) => void;
  onClear?: () => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  debounceMs?: number;
}

export default function SearchInput({
  value,
  onChange,
  onClear,
  placeholder = 'Search...',
  disabled = false,
  className = '',
  debounceMs = 300,
}: SearchInputProps) {
  const isDebounced = debounceMs > 0;
  const [inputValue, setInputValue] = useState(value);
  const debouncedValue = useDebounce(inputValue, isDebounced ? debounceMs : 0);

  useEffect(() => {
    setInputValue(value);
  }, [value]);

  useEffect(() => {
    if (!isDebounced || debouncedValue === value) return;
    // Ignore stale debounced values after clear or rapid edits.
    if (debouncedValue !== inputValue) return;
    onChange?.({ target: { value: debouncedValue } });
  }, [debouncedValue, inputValue, isDebounced, onChange, value]);

  const displayValue = isDebounced ? inputValue : value;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (isDebounced) {
      setInputValue(e.target.value);
      return;
    }
    onChange?.(e);
  };

  const handleClear = () => {
    if (isDebounced) {
      setInputValue('');
    }

    onChange?.({ target: { value: '' } });
    onClear?.();
  };

  return (
    <div className={`relative ${className}`}>
      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
        <Search className="w-5 h-5 text-gray-400" />
      </div>

      <input
        type="text"
        value={displayValue}
        onChange={handleChange}
        placeholder={placeholder}
        disabled={disabled}
        className="w-full pl-10 pr-10 py-2 border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 placeholder-gray-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-sky-500 focus:border-blue-500 dark:focus:border-sky-500 disabled:bg-gray-100 dark:disabled:bg-slate-700 disabled:cursor-not-allowed"
      />

      {displayValue && !disabled && (
        <button
          type="button"
          onClick={handleClear}
          className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 dark:text-slate-500 hover:text-gray-600 dark:hover:text-slate-300 transition-colors"
          aria-label="Clear search"
        >
          <X className="w-5 h-5" />
        </button>
      )}
    </div>
  );
}
