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
    <tbody className={`bg-white divide-y divide-gray-200 ${className}`}>
      {children}
    </tbody>
  );
}
