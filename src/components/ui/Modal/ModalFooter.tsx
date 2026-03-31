import type { ReactNode } from 'react';

interface ModalFooterProps {
  children: ReactNode;
  className?: string;
}

export default function ModalFooter({ children, className = '' }: ModalFooterProps) {
  return (
    <div className={`flex items-center justify-end gap-3 p-6 border-t border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-900/50 ${className}`}>
      {children}
    </div>
  );
}
