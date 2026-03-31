import type { ReactNode } from 'react';

interface CardProps {
  children: ReactNode;
  hoverable?: boolean;
  clickable?: boolean;
  onClick?: () => void;
  className?: string;
}

export default function Card({
  children,
  hoverable = false,
  clickable = false,
  onClick,
  className = ''
}: CardProps) {
  const baseStyles = 'bg-white dark:bg-slate-800 rounded-lg shadow-md border border-gray-200 dark:border-slate-700';
  
  const interactiveStyles = hoverable || clickable
    ? 'transition-shadow hover:shadow-lg'
    : '';
  
  const cursorStyles = clickable || onClick
    ? 'cursor-pointer'
    : '';

  return (
    <div
      className={`${baseStyles} ${interactiveStyles} ${cursorStyles} ${className}`}
      onClick={onClick}
    >
      {children}
    </div>
  );
}
