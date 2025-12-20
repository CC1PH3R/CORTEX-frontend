import { Activity, CheckCircle, XCircle, Building2 } from 'lucide-react';

const AuditStatsCards = ({ stats }) => {
  const cards = [
    {
      title: 'Total Events',
      value: stats.total.toLocaleString(),
      icon: Activity,
      color: 'blue',
      subtitle: 'In current view'
    },
    {
      title: 'Successful',
      value: stats.successful.toLocaleString(),
      icon: CheckCircle,
      color: 'green',
      subtitle: 'Completed actions'
    },
    {
      title: 'Failed',
      value: stats.failed.toLocaleString(),
      icon: XCircle,
      color: 'red',
      subtitle: 'Need attention'
    },
    {
      title: 'Unique Tenants',
      value: stats.uniqueTenants,
      icon: Building2,
      color: 'purple',
      subtitle: 'Active tenants'
    }
  ];

  const colorClasses = {
    blue: {
      bg: 'bg-blue-50',
      text: 'text-blue-600'
    },
    green: {
      bg: 'bg-green-50',
      text: 'text-green-600'
    },
    red: {
      bg: 'bg-red-50',
      text: 'text-red-600'
    },
    purple: {
      bg: 'bg-purple-50',
      text: 'text-purple-600'
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {cards.map((card, index) => {
        const IconComponent = card.icon;
        const colors = colorClasses[card.color];
        
        return (
          <div key={index} className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 rounded-lg ${colors.bg}`}>
                <IconComponent size={24} className={colors.text} />
              </div>
            </div>
            
            <h3 className="text-gray-600 text-sm font-medium mb-1">{card.title}</h3>
            <p className="text-3xl font-bold text-gray-900 mb-2">{card.value}</p>
            <p className="text-gray-500 text-xs">{card.subtitle}</p>
          </div>
        );
      })}
    </div>
  );
};

export default AuditStatsCards;