import type { ReactNode } from 'react';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  /** Accent colour family for the left border + icon area */
  color?: 'sky' | 'emerald' | 'amber' | 'red' | 'purple' | 'blue';
  icon?: ReactNode;
  className?: string;
}

const colorMap: Record<NonNullable<PageHeaderProps['color']>, { border: string; icon: string; title: string }> = {
  sky:     { border: 'border-sky-500',     icon: 'bg-sky-100 dark:bg-sky-900/40 text-sky-600 dark:text-sky-400',     title: 'text-sky-600 dark:text-sky-400'     },
  emerald: { border: 'border-emerald-500', icon: 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400', title: 'text-emerald-600 dark:text-emerald-400' },
  amber:   { border: 'border-amber-500',   icon: 'bg-amber-100 dark:bg-amber-900/40 text-amber-600 dark:text-amber-400',   title: 'text-amber-600 dark:text-amber-400'   },
  red:     { border: 'border-red-500',     icon: 'bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-400',     title: 'text-red-600 dark:text-red-400'     },
  purple:  { border: 'border-purple-500',  icon: 'bg-purple-100 dark:bg-purple-900/40 text-purple-600 dark:text-purple-400',  title: 'text-purple-600 dark:text-purple-400'  },
  blue:    { border: 'border-blue-500',    icon: 'bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400',   title: 'text-blue-600 dark:text-blue-400'    },
};

export default function PageHeader({
  title,
  subtitle,
  actions,
  color = 'sky',
  icon,
  className = ''
}: PageHeaderProps) {
  const c = colorMap[color];

  return (
    <div className={`flex items-center justify-between py-4 mb-6 border-b border-gray-200 dark:border-slate-700 ${className}`}>
      <div className="flex items-center gap-4">
        {/* Colored left accent bar */}
        <div className={`w-1 h-10 rounded-full ${c.border} bg-current`} style={{ backgroundColor: 'currentColor' }} />

        {icon && (
          <div className={`p-2.5 rounded-xl ${c.icon}`}>
            {icon}
          </div>
        )}

        <div>
          <h1 className={`text-xl font-bold ${c.title}`}>{title}</h1>
          {subtitle && (
            <p className="text-sm text-gray-500 dark:text-slate-400 mt-0.5">{subtitle}</p>
          )}
        </div>
      </div>

      {actions && (
        <div className="flex items-center gap-2 flex-shrink-0">
          {actions}
        </div>
      )}
    </div>
  );
}
