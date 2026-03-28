import { Activity, CheckCircle, XCircle, Building2 } from 'lucide-react';
import { StatCard } from '../../../../components/ui/Card';

const STAT_CONFIG = [
  { key: 'total',         label: 'Total Events',    icon: Activity,   color: 'blue',   subLabel: 'In current view' },
  { key: 'successful',    label: 'Successful',      icon: CheckCircle, color: 'green',  subLabel: 'Completed actions' },
  { key: 'failed',        label: 'Failed',          icon: XCircle,    color: 'red',    subLabel: 'Need attention' },
  { key: 'uniqueTenants', label: 'Unique Tenants',  icon: Building2,  color: 'purple', subLabel: 'Active tenants' },
];

const AuditStatsCards = ({ stats }: any) => (
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
    {STAT_CONFIG.map(({ key, label, icon: Icon, color, subLabel }) => (
      <StatCard
        key={key}
        label={label}
        value={typeof stats[key] === 'number' ? stats[key].toLocaleString() : stats[key]}
        subLabel={subLabel}
        color={color as any}
        icon={<Icon size={24} />}
      />
    ))}
  </div>
);

export default AuditStatsCards;