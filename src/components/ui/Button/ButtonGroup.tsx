import type { ReactNode } from 'react';

interface ButtonGroupProps {
  children: ReactNode;
  className?: string;
}

export default function ButtonGroup({ children, className = '' }: ButtonGroupProps) {
  return (
    <div className={`inline-flex rounded-lg shadow-sm ${className}`} role="group">
      {children}
    </div>
  );
}
