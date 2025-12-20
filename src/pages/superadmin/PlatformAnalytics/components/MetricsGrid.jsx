import { Users, Building2, DollarSign, Activity } from 'lucide-react';

const MetricsGrid = ({ overview }) => {
  const metrics = [
    {
      category: 'Tenants',
      icon: Building2,
      color: 'blue',
      items: [
        { label: 'Total Tenants', value: overview.totalTenants, suffix: '' },
        { label: 'Active', value: overview.activeTenants, suffix: '', highlight: 'green' },
        { label: 'Suspended', value: overview.suspendedTenants, suffix: '', highlight: 'yellow' }
      ]
    },
    {
      category: 'Clients',
      icon: Users,
      color: 'green',
      items: [
        { label: 'Total Clients', value: overview.totalClients, suffix: '' },
        { label: 'Active Clients', value: overview.activeClients, suffix: '', highlight: 'green' },
        { 
          label: 'Active Rate', 
          value: overview.totalClients > 0 
            ? ((overview.activeClients / overview.totalClients) * 100).toFixed(1) 
            : 0, 
          suffix: '%' 
        }
      ]
    },
    {
      category: 'Revenue',
      icon: DollarSign,
      color: 'purple',
      items: [
        { label: 'Monthly Revenue', value: `KSH ${overview.monthlyRevenue.toLocaleString()}`, suffix: '' },
        { label: 'Total Payments', value: overview.totalPayments.toLocaleString(), suffix: '' },
        { 
          label: 'Avg per Active Client', 
          value: overview.activeClients > 0 
            ? `KSH ${Math.round(overview.monthlyRevenue / overview.activeClients)}`
            : 'N/A', 
          suffix: '' 
        }
      ]
    },
    {
      category: 'Users',
      icon: Activity,
      color: 'orange',
      items: [
        { label: 'Total Admin Users', value: overview.totalUsers, suffix: '' },
        { 
          label: 'Avg per Tenant', 
          value: overview.totalTenants > 0 
            ? (overview.totalUsers / overview.totalTenants).toFixed(1)
            : 0, 
          suffix: '' 
        },
        { label: 'Active Tenants', value: overview.activeTenants, suffix: '' }
      ]
    }
  ];

  const colorClasses = {
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-green-50 text-green-600',
    purple: 'bg-purple-50 text-purple-600',
    orange: 'bg-orange-50 text-orange-600'
  };

  const highlightClasses = {
    green: 'text-green-700 font-semibold',
    yellow: 'text-yellow-700 font-semibold',
    red: 'text-red-700 font-semibold'
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {metrics.map((metric, index) => {
        const IconComponent = metric.icon;
        return (
          <div key={index} className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className={`p-2 rounded-lg ${colorClasses[metric.color]}`}>
                <IconComponent size={20} />
              </div>
              <h3 className="font-semibold text-gray-900">{metric.category}</h3>
            </div>
            <div className="space-y-3">
              {metric.items.map((item, idx) => (
                <div key={idx} className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">{item.label}</span>
                  <span className={`text-sm ${
                    item.highlight 
                      ? highlightClasses[item.highlight]
                      : 'text-gray-900 font-medium'
                  }`}>
                    {item.value}{item.suffix}
                  </span>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default MetricsGrid;