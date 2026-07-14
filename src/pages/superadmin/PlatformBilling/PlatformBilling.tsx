import { useState } from 'react';
import type { ReactNode } from 'react';
import EmptyState from '@/components/ui/EmptyState';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import BillingSummaryCard from './components/BillingSummaryCard';
import TenantRevenueTable from './components/TenantRevenueTable';
import TenantBillingModal from './components/TenantBillingModal';
import { DollarSign, TrendingUp, Users, AlertCircle, AlertTriangle } from 'lucide-react';
import type { TenantBillingItem } from '@/types/api';
import { formatCurrency, formatNumber } from '@/utils/formatters';
import PageHeader from '@/components/ui/PageHeader';
import { usePlatformBillingOverviewQuery } from '@/hooks/queries/usePlatformDashboard';

type SummaryCard = {
  label: string;
  value: string | number;
  icon: ReactNode;
  color: 'blue' | 'green' | 'amber' | 'gray' | 'red' | 'purple' | 'orange';
  subLabel?: string;
};

const PlatformBilling = () => {
  const { data: billingData, isLoading: loading, isError } = usePlatformBillingOverviewQuery();
  const [selectedTenant, setSelectedTenant] = useState<TenantBillingItem | null>(null);
  const [showModal, setShowModal] = useState(false);

  const handleViewTenantBilling = (tenant: TenantBillingItem) => {
    setSelectedTenant(tenant);
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedTenant(null);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <LoadingSpinner size="lg" text="Loading billing data..." />
      </div>
    );
  }

  if (isError || !billingData) {
    return (
      <EmptyState
        icon={<AlertCircle size={48} />}
        title="No billing data available"
      />
    );
  }

  const { summary, tenants } = billingData;

  const totalUnpaidCycles = tenants.reduce(
    (sum: number, t: { unpaidCycles?: number }) => sum + (t.unpaidCycles ?? 0),
    0
  );

  const summaryCards: SummaryCard[] = [
    {
      label: 'Total Monthly Revenue',
      value: formatCurrency(summary.totalRevenue, 'KSH', 0),
      icon: <DollarSign size={24} />,
      color: 'green',
      subLabel: 'Expected revenue this month',
    },
    {
      label: 'Active Tenants',
      value: summary.totalTenants,
      icon: <Users size={24} />,
      color: 'blue',
      subLabel: `${tenants.filter((t: { activeClients: number }) => t.activeClients > 0).length} with active clients`,
    },
    {
      label: 'Total Active Clients',
      value: formatNumber(summary.totalActiveClients),
      icon: <TrendingUp size={24} />,
      color: 'purple',
      subLabel: 'Across all tenants',
    },
    {
      label: 'Avg Revenue/Tenant',
      value: formatCurrency(Math.round(summary.averageRevenuePerTenant), 'KSH', 0),
      icon: <DollarSign size={24} />,
      color: 'amber',
      subLabel: 'Average monthly billing',
    },
    {
      label: 'Unpaid Cycles',
      value: totalUnpaidCycles,
      icon: <AlertTriangle size={24} />,
      color: totalUnpaidCycles > 0 ? 'amber' : 'gray',
      subLabel: totalUnpaidCycles > 0 ? 'Awaiting manual collection' : 'All cycles paid',
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Platform Billing"
        subtitle="Monthly revenue from all tenants"
        color="emerald"
        icon={<DollarSign size={20} />}
      />

      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-6">
        {summaryCards.map((card, index) => (
          <BillingSummaryCard key={index} {...card} />
        ))}
      </div>

      <TenantRevenueTable tenants={tenants} onViewDetails={handleViewTenantBilling} />

      {showModal && selectedTenant && (
        <TenantBillingModal tenant={selectedTenant} onClose={handleCloseModal} />
      )}
    </div>
  );
};

export default PlatformBilling;
