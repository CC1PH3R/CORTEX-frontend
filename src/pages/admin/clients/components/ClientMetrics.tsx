import PropTypes from 'prop-types';
import { StatCard } from '../../../../components/ui/Card';

export default function ClientMetrics({ clients }: any) {
  const activeSubscriptions = clients.filter(
    (c: any) => c.subscription?.some((s: any) => s.status === 'ACTIVE')
  ).length;

  const gracePeriod = clients.filter(
    (c: any) => c.graceUntil && new Date(c.graceUntil) > new Date() &&
      !c.subscription?.some((s: any) => s.status === 'ACTIVE')
  ).length;

  const inactive = clients.filter((c: any) => c.routerStatus === 'DISABLED').length;

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
      <StatCard label="Total Clients" value={clients.length} color="blue"
        icon={<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>}
      />
      <StatCard label="Subscribed Clients" value={activeSubscriptions} color="green"
        icon={<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
      />
      <StatCard label="Graced Clients" value={gracePeriod} color="amber"
        icon={<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
      />
      <StatCard label="Inactive Clients" value={inactive} color="gray"
        icon={<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" /></svg>}
      />
    </div>
  );
}

ClientMetrics.propTypes = {
  clients: PropTypes.array.isRequired
};
