import type { ReactNode } from 'react';

interface FormFieldProps {
  label?: string | ReactNode;
  error?: string;
  required?: boolean;
  helperText?: string | ReactNode;
  children: ReactNode;
  className?: string;
}

export default function FormField({
  label,
  error,
  required = false,
  helperText,
  children,
  className = ''
}: FormFieldProps) {
  return (
    <div className={`space-y-1.5 ${className}`}>
      {label && (
        <label className="block text-sm font-medium text-gray-700 dark:text-slate-300">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      
      {children}
      
      {helperText && !error && (
        <p className="text-xs text-gray-500 dark:text-slate-500">{helperText}</p>
      )}
      
      {error && (
        <p className="text-xs text-red-600">{error}</p>
      )}
    </div>
  );
}
