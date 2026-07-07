import { Loader2 } from 'lucide-react';

type SpinnerSize = 'sm' | 'md' | 'lg' | 'xl';
type SpinnerVariant = 'primary' | 'secondary' | 'white';

interface LoadingSpinnerProps {
  size?: SpinnerSize;
  variant?: SpinnerVariant;
  text?: string;
  message?: string;
  fullScreen?: boolean;
  className?: string;
  inline?: boolean;
}

export default function LoadingSpinner({
  size = 'md',
  variant = 'primary',
  text,
  message,
  fullScreen = false,
  className = '',
  inline = false,
}: LoadingSpinnerProps) {
  const sizeStyles: Record<SpinnerSize, string> = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
    xl: 'w-16 h-16'
  };

  const variantStyles: Record<SpinnerVariant, string> = {
    primary: 'text-blue-600',
    secondary: 'text-gray-600',
    white: 'text-white'
  };

  const displayText = message ?? text;

  const spinnerIcon = (
    <Loader2
      className={`animate-spin ${sizeStyles[size]} ${variantStyles[variant]} ${className}`}
    />
  );

  if (inline) {
    return spinnerIcon;
  }

  const spinner = (
    <div className={`flex flex-col items-center justify-center gap-3 ${className}`}>
      {spinnerIcon}
      {displayText && (
        <p className={`text-sm ${variant === 'white' ? 'text-white' : 'text-gray-600 dark:text-slate-400'}`}>
          {displayText}
        </p>
      )}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
        <div className="bg-white dark:bg-slate-800 rounded-lg p-8">
          {spinner}
        </div>
      </div>
    );
  }

  return spinner;
}
