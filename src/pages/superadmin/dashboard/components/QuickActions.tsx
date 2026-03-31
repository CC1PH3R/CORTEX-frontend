import { useNavigate } from 'react-router-dom';
import { Plus, Settings, Activity, BarChart3, Shield, DollarSign } from 'lucide-react';
import Button from '../../../../components/ui/Button/Button';

const QuickActions = () => {
  const navigate = useNavigate();

  const actions = [
    {
      label: 'Add Tenant',
      icon: Plus,
      color: 'green',
      onClick: () => navigate('/superadmin/tenants/new')
    },
    {
      label: 'System Health',
      icon: Settings,
      color: 'blue',
      onClick: () => navigate('/superadmin/system')
    },
    {
      label: 'Job Queues',
      icon: Activity,
      color: 'purple',
      onClick: () => navigate('/superadmin/queues')
    },
    {
      label: 'Analytics',
      icon: BarChart3,
      color: 'orange',
      onClick: () => navigate('/superadmin/analytics')
    },
    {
      label: 'Audit Logs',
      icon: Shield,
      color: 'red',
      onClick: () => navigate('/superadmin/audit')
    },
    {
      label: 'Billing',
      icon: DollarSign,
      color: 'green',
      onClick: () => navigate('/superadmin/billing')
    }
  ];

  // Color variants
  const colorVariants = {
    green: 'bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 hover:bg-green-100 dark:hover:bg-green-900/30 border-green-200 dark:border-green-800',
    blue: 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/30 border-blue-200 dark:border-blue-800',
    purple: 'bg-purple-50 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400 hover:bg-purple-100 dark:hover:bg-purple-900/30 border-purple-200 dark:border-purple-800',
    orange: 'bg-orange-50 dark:bg-orange-900/20 text-orange-600 dark:text-orange-400 hover:bg-orange-100 dark:hover:bg-orange-900/30 border-orange-200 dark:border-orange-800',
    red: 'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/30 border-red-200 dark:border-red-800'
  };

  return (
    <div className="bg-white dark:bg-slate-800 rounded-lg border border-gray-200 dark:border-slate-700 p-6">
      <h3 className="text-sm font-semibold text-gray-700 dark:text-slate-300 mb-4">Quick Actions</h3>
      
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {actions.map((action) => {
          const IconComponent = action.icon;
          const colorClass = (colorVariants as Record<string, string>)[action.color];
          
          return (
            <Button
              key={action.label}
              variant="ghost"
              onClick={action.onClick}
              className={`flex-col gap-2 p-4 rounded-lg border transition-colors ${colorClass}`}
            >
              <IconComponent size={20} />
              <span className="text-xs font-medium text-center">
                {action.label}
              </span>
            </Button>
          );
        })}
      </div>
    </div>
  );
};

export default QuickActions;
