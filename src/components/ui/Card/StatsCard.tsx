import PropTypes from 'prop-types';
import type { ReactNode } from 'react';
import Card from './Card';
import CardHeader from './CardHeader';
import CardBody from './CardBody';

interface StatItem {
  label: string;
  value: string | number;
  icon?: ReactNode;
}

interface StatsCardProps {
  title: string;
  stats?: StatItem[];
  actions?: ReactNode;
  className?: string;
}

export default function StatsCard({
  title,
  stats = [],
  actions,
  className = ''
}: StatsCardProps) {
  return (
    <Card className={className}>
      <CardHeader title={title} actions={actions} />
      <CardBody>
        <div className="grid grid-cols-2 gap-4">
          {stats.map((stat, index) => (
            <div key={index} className="flex items-center gap-3">
              {stat.icon && (
                <div className="p-2 bg-gray-100 rounded-lg text-gray-600">
                  {stat.icon}
                </div>
              )}
              <div>
                <p className="text-xs text-gray-600">{stat.label}</p>
                <p className="text-lg font-semibold text-gray-900">{stat.value}</p>
              </div>
            </div>
          ))}
        </div>
      </CardBody>
    </Card>
  );
}

StatsCard.propTypes = {
  title: PropTypes.string.isRequired,
  stats: PropTypes.arrayOf(
    PropTypes.shape({
      label: PropTypes.string.isRequired,
      value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
      icon: PropTypes.node
    })
  ).isRequired,
  actions: PropTypes.node,
  className: PropTypes.string
};
