import { Activity, CheckCircle, XCircle, Building2 } from 'lucide-react';
import { formatNumber } from '@/utils/formatters';
import { StatCard } from '../../../../components/ui/Card';

type AuditStats = { total: number; successful: number; failed: number; uniqueTenants: number };
type StatColor = 'blue' | 'green' | 'amber' | 'gray' | 'red' | 'purple' | 'orange';

const STAT_CONFIG = [
  { key: 'total',         label: 'Total Events',    icon: Activity,   color: 'blue',   subLabel: 'In current view' },
  { key: 'successful',    label: 'Successful',      icon: CheckCircle, color: 'green',  subLabel: 'Completed actions' },
  { key: 'failed',        label: 'Failed',          icon: XCircle,    color: 'red',    subLabel: 'Need attention' },
  { key: 'uniqueTenants', label: 'Unique Tenants',  icon: Building2,  color: 'purple', subLabel: 'Active tenants' },
] as const satisfies Array<{ key: keyof AuditStats; label: string; icon: typeof Activity; color: StatColor; subLabel: string }>;

const AuditStatsCards = ({ stats }: { stats: AuditStats }) => (
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
    {STAT_CONFIG.map(({ key, label, icon: Icon, color, subLabel }) => (
      <StatCard
        key={key}
        label={label}
        value={formatNumber(stats[key])}
        subLabel={subLabel}
        color={color}
        icon={<Icon size={24} />}
      />
    ))}
  </div>
);

export default AuditStatsCards;
