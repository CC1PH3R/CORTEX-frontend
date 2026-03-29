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
    green: 'bg-green-50 text-green-600 hover:bg-green-100 border-green-200',
    blue: 'bg-blue-50 text-blue-600 hover:bg-blue-100 border-blue-200',
    purple: 'bg-purple-50 text-purple-600 hover:bg-purple-100 border-purple-200',
    orange: 'bg-orange-50 text-orange-600 hover:bg-orange-100 border-orange-200',
    red: 'bg-red-50 text-red-600 hover:bg-red-100 border-red-200'
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <h3 className="text-sm font-semibold text-gray-700 mb-4">Quick Actions</h3>
      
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
