import type { ReactNode } from 'react';

interface TableProps {
  children: ReactNode;
  className?: string;
}

export default function Table({
  children,
  className = ''
}: TableProps) {
  return (
    <div className="overflow-x-auto">
      <table className={`min-w-full divide-y divide-gray-200 dark:divide-slate-700 ${className}`}>
        {children}
      </table>
    </div>
  );
}
