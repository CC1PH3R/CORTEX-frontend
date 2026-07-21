import { AlertTriangle } from 'lucide-react';
import Button from '@/components/ui/Button/Button';

interface ErrorFallbackProps {
  resetError?: () => void;
}

export default function ErrorFallback({ resetError }: ErrorFallbackProps) {
  const handleReload = () => {
    window.location.reload();
  };

  const handleGoHome = () => {
    window.location.href = '/login';
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 bg-gray-50 dark:bg-slate-900">
      <div className="max-w-md w-full text-center">
        <div className="inline-flex p-4 rounded-2xl bg-red-50 dark:bg-red-900/20 mb-4">
          <AlertTriangle className="w-12 h-12 text-red-500 dark:text-red-400" aria-hidden />
        </div>

        <h1 className="text-xl font-semibold text-gray-900 dark:text-slate-100 mb-2">
          Something went wrong
        </h1>

        <p className="text-sm text-gray-600 dark:text-slate-400 mb-8">
          An unexpected error occurred. You can try again, or go back to the login page.
          The team has been notified automatically.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          {resetError ? (
            <Button variant="primary" onClick={resetError}>
              Try again
            </Button>
          ) : (
            <Button variant="primary" onClick={handleReload}>
              Reload page
            </Button>
          )}
          <Button variant="outline" onClick={handleGoHome}>
            Go to login
          </Button>
        </div>
      </div>
    </div>
  );
}
