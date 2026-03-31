import type { ReactNode } from 'react';

interface TableBodyProps {
  children: ReactNode;
  className?: string;
}

export default function TableBody({
  children,
  className = ''
}: TableBodyProps) {
  return (
    <tbody className={`bg-white dark:bg-slate-800 divide-y divide-gray-200 dark:divide-slate-700 ${className}`}>
      {children}
    </tbody>
  );
}
