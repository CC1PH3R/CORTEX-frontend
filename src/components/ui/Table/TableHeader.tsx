import type { ReactNode } from 'react';

interface TableHeaderProps {
  children: ReactNode;
  className?: string;
}

export default function TableHeader({
  children,
  className = ''
}: TableHeaderProps) {
  return (
    <thead className={`bg-gray-50 dark:bg-slate-700/60 ${className}`}>
      {children}
    </thead>
  );
}
