import PropTypes from 'prop-types';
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
  blue:   { card: 'from-blue-50 to-blue-100 border-blue-200',     label: 'text-gray-600',   value: 'text-gray-900',   sub: 'text-gray-500',   icon: 'bg-blue-200 text-blue-700'   },
  green:  { card: 'from-green-50 to-green-100 border-green-200',   label: 'text-green-700',  value: 'text-green-900',  sub: 'text-green-600',  icon: 'bg-green-200 text-green-700'  },
  amber:  { card: 'from-amber-50 to-amber-100 border-amber-200',   label: 'text-amber-700',  value: 'text-amber-900',  sub: 'text-amber-600',  icon: 'bg-amber-200 text-amber-700'  },
  gray:   { card: 'from-gray-50 to-gray-100 border-gray-200',      label: 'text-gray-600',   value: 'text-gray-900',   sub: 'text-gray-500',   icon: 'bg-gray-200 text-gray-600'    },
  red:    { card: 'from-red-50 to-red-100 border-red-200',         label: 'text-red-700',    value: 'text-red-900',    sub: 'text-red-600',    icon: 'bg-red-200 text-red-700'      },
  purple: { card: 'from-purple-50 to-purple-100 border-purple-200',label: 'text-purple-700', value: 'text-purple-900', sub: 'text-purple-600', icon: 'bg-purple-200 text-purple-700'},
  orange: { card: 'from-orange-50 to-orange-100 border-orange-200',label: 'text-orange-700', value: 'text-orange-900', sub: 'text-orange-600', icon: 'bg-orange-200 text-orange-700'},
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

StatCard.propTypes = {
  label:    PropTypes.string.isRequired,
  value:    PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  subLabel: PropTypes.string,
  color:    PropTypes.oneOf(['blue', 'green', 'amber', 'gray', 'red', 'purple']),
  icon:     PropTypes.node,
};
