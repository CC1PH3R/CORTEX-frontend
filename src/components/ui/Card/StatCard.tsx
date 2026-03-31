import type { ReactNode } from 'react';

type StatColor = 'blue' | 'green' | 'amber' | 'gray' | 'red' | 'purple' | 'orange';

interface ColorConfig {
  card: string;
  label: string;
  value: string;
  sub: string;
  icon: string;
}

const COLOR_MAP: Record<StatColor, ColorConfig> = {
  blue:   { card: 'from-blue-50 to-blue-100 border-blue-200 dark:from-blue-900/40 dark:to-blue-900/20 dark:border-blue-800',     label: 'text-gray-600 dark:text-blue-300',   value: 'text-gray-900 dark:text-slate-100',   sub: 'text-gray-500 dark:text-blue-400',   icon: 'bg-blue-200 text-blue-700 dark:bg-blue-800 dark:text-blue-300'   },
  green:  { card: 'from-green-50 to-green-100 border-green-200 dark:from-green-900/40 dark:to-green-900/20 dark:border-green-800',   label: 'text-green-700 dark:text-green-300',  value: 'text-green-900 dark:text-slate-100',  sub: 'text-green-600 dark:text-green-400',  icon: 'bg-green-200 text-green-700 dark:bg-green-800 dark:text-green-300'  },
  amber:  { card: 'from-amber-50 to-amber-100 border-amber-200 dark:from-amber-900/40 dark:to-amber-900/20 dark:border-amber-800',   label: 'text-amber-700 dark:text-amber-300',  value: 'text-amber-900 dark:text-slate-100',  sub: 'text-amber-600 dark:text-amber-400',  icon: 'bg-amber-200 text-amber-700 dark:bg-amber-800 dark:text-amber-300'  },
  gray:   { card: 'from-gray-50 to-gray-100 border-gray-200 dark:from-slate-800 dark:to-slate-700 dark:border-slate-600',      label: 'text-gray-600 dark:text-slate-400',   value: 'text-gray-900 dark:text-slate-100',   sub: 'text-gray-500 dark:text-slate-500',   icon: 'bg-gray-200 text-gray-600 dark:bg-slate-600 dark:text-slate-300'    },
  red:    { card: 'from-red-50 to-red-100 border-red-200 dark:from-red-900/40 dark:to-red-900/20 dark:border-red-800',         label: 'text-red-700 dark:text-red-300',    value: 'text-red-900 dark:text-slate-100',    sub: 'text-red-600 dark:text-red-400',    icon: 'bg-red-200 text-red-700 dark:bg-red-800 dark:text-red-300'      },
  purple: { card: 'from-purple-50 to-purple-100 border-purple-200 dark:from-purple-900/40 dark:to-purple-900/20 dark:border-purple-800',label: 'text-purple-700 dark:text-purple-300', value: 'text-purple-900 dark:text-slate-100', sub: 'text-purple-600 dark:text-purple-400', icon: 'bg-purple-200 text-purple-700 dark:bg-purple-800 dark:text-purple-300'},
  orange: { card: 'from-orange-50 to-orange-100 border-orange-200 dark:from-orange-900/40 dark:to-orange-900/20 dark:border-orange-800',label: 'text-orange-700 dark:text-orange-300', value: 'text-orange-900 dark:text-slate-100', sub: 'text-orange-600 dark:text-orange-400', icon: 'bg-orange-200 text-orange-700 dark:bg-orange-800 dark:text-orange-300'},
};

interface StatCardProps {
  label: string;
  value: string | number;
  subLabel?: string;
  color?: StatColor;
  icon?: ReactNode;
}

export default function StatCard({ label, value, subLabel, color = 'blue', icon }: StatCardProps) {
  const c = COLOR_MAP[color] ?? COLOR_MAP.blue;

  return (
    <div className={`bg-gradient-to-br ${c.card} px-3 py-2 rounded-lg border shadow-sm`}>
      <div className="flex items-center justify-between">
        <div>
          <p className={`text-xs font-medium ${c.label}`}>{label}</p>
          <p className={`text-lg font-bold ${c.value}`}>{value}</p>
          {subLabel && <p className={`text-xs ${c.sub}`}>{subLabel}</p>}
        </div>
        {icon && (
          <div className={`p-2 rounded-full ${c.icon}`}>
            {icon}
          </div>
        )}
      </div>
    </div>
  );
}
