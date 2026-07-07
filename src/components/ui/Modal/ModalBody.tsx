import type { ReactNode } from 'react';

interface ModalBodyProps {
  children: ReactNode;
  className?: string;
  onScroll?: React.UIEventHandler<HTMLDivElement>;
}

export default function ModalBody({ children, className = '', onScroll }: ModalBodyProps) {
  return (
    <div className={`p-6 overflow-y-auto flex-1 ${className}`} onScroll={onScroll}>
      {children}
    </div>
  );
}
