import { Users, Building2, DollarSign, Activity } from 'lucide-react';
import { formatNumber, formatCurrency } from '@/utils/formatters';
import { Card, CardHeader, CardBody } from '../../../../components/ui/Card';

const MetricsGrid = ({ overview }: { overview: { totalTenants: number; activeTenants: number; suspendedTenants: number; totalClients: number; activeClients: number; monthlyRevenue: number; totalPayments: number; totalUsers: number } }) => {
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
        { label: 'Monthly Revenue', value: formatCurrency(overview.monthlyRevenue, 'KSH', 0), suffix: '' },
        { label: 'Total Payments', value: formatNumber(overview.totalPayments), suffix: '' },
        { 
          label: 'Avg per Active Client', 
          value: overview.activeClients > 0 
            ? formatCurrency(Math.round(overview.monthlyRevenue / overview.activeClients), 'KSH', 0)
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
          <Card key={index}>
            <CardHeader
              title={metric.category}
              icon={<IconComponent size={20} />}
            />
            <CardBody>
              <div className="space-y-3">
                {metric.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between items-center">
                    <span className="text-sm text-gray-600 dark:text-slate-400">{item.label}</span>
                    <span className={`text-sm ${
                      item.highlight
                        ? (highlightClasses as Record<string, string>)[item.highlight]
                        : 'text-gray-900 dark:text-slate-100 font-medium'
                    }`}>
                      {item.value}{item.suffix}
                    </span>
                  </div>
                ))}
              </div>
            </CardBody>
          </Card>
        );
      })}
    </div>
  );
};

export default MetricsGrid;
