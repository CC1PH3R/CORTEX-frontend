import { TrendingUp, TrendingDown } from 'lucide-react';

const AnalyticsSummaryCard = ({ title, value, subtitle, icon: Icon, color, trend }) => {
  const colorClasses = {
    green: {
      bg: 'bg-green-50',
      text: 'text-green-600'
    },
    blue: {
      bg: 'bg-blue-50',
      text: 'text-blue-600'
    },
    purple: {
      bg: 'bg-purple-50',
      text: 'text-purple-600'
    },
    orange: {
      bg: 'bg-orange-50',
      text: 'text-orange-600'
    }
  };

  const colors = colorClasses[color] || colorClasses.blue;

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between mb-4">
        <div className={`p-3 rounded-lg ${colors.bg}`}>
          <Icon size={24} className={colors.text} />
        </div>
        {trend && (
          <div className={`flex items-center gap-1 text-sm font-medium ${
            trend > 0 ? 'text-green-600' : 'text-red-600'
          }`}>
            {trend > 0 ? (
              <>
                <TrendingUp size={16} />
                +{trend}%
              </>
            ) : (
              <>
                <TrendingDown size={16} />
                {trend}%
              </>
            )}
          </div>
        )}
      </div>
      
      <h3 className="text-gray-600 text-sm font-medium mb-1">{title}</h3>
      <p className="text-3xl font-bold text-gray-900 mb-2">{value}</p>
      {subtitle && (
        <p className="text-gray-500 text-xs">{subtitle}</p>
      )}
    </div>
  );
};

export default AnalyticsSummaryCard;