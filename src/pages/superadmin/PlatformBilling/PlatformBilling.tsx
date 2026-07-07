import { useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import { billingService } from '../../../services/superadmin';
import useToast from '../../../hooks/useToast';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import EmptyState from '../../../components/ui/EmptyState';
import Button from '../../../components/ui/Button/Button';
import BillingSummaryCard from './components/BillingSummaryCard';
import TenantRevenueTable from './components/TenantRevenueTable';
import TenantBillingModal from './components/TenantBillingModal';
import { RefreshCw, DollarSign, TrendingUp, Users, AlertCircle, AlertTriangle } from 'lucide-react';
import type { BillingOverviewData, TenantBillingItem } from '../../../types/api';
import { formatCurrency, formatNumber } from '@/utils/formatters';
import PageHeader from '../../../components/ui/PageHeader';

type SummaryCard = {
  label: string;
  value: string | number;
  icon: ReactNode;
  color: 'blue' | 'green' | 'amber' | 'gray' | 'red' | 'purple' | 'orange';
  subLabel?: string;
};

const PlatformBilling = () => {
  const toast = useToast();
  const [billingData, setBillingData] = useState<BillingOverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedTenant, setSelectedTenant] = useState<TenantBillingItem | null>(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    loadBillingData();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadBillingData = async () => {
    setLoading(true);
    const result = await billingService.getBillingOverview();
    
    if (result.success) {
      setBillingData(result.data);
    } else {
      toast.error(result.error || 'Failed to load billing data');
    }
    setLoading(false);
  };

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

  if (!billingData) {
    return (
      <EmptyState
        icon={<AlertCircle size={48} />}
        title="No billing data available"
      />
    );
  }

  const { summary, tenants } = billingData;

  const totalUnpaidCycles = tenants.reduce((sum: number, t: { unpaidCycles?: number }) => sum + (t.unpaidCycles ?? 0), 0);

  // Calculate summary metrics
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
      {/* Header */}
      <PageHeader
        title="Platform Billing"
        subtitle="Monthly revenue from all tenants"
        color="emerald"
        icon={<DollarSign size={20} />}
        actions={
          <Button
            variant="outline"
            icon={<RefreshCw size={16} />}
            onClick={loadBillingData}
            loading={loading}
          >
            Refresh Data
          </Button>
        }
      />

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-6">
        {summaryCards.map((card, index) => (
          <BillingSummaryCard key={index} {...card} />
        ))}
      </div>

      {/* Tenant Revenue Table */}
      <TenantRevenueTable
        tenants={tenants}
        onViewDetails={handleViewTenantBilling}
      />

      {/* Tenant Billing Modal */}
      {showModal && selectedTenant && (
        <TenantBillingModal
          tenant={selectedTenant}
          onClose={handleCloseModal}
        />
      )}
    </div>
  );
};

export default PlatformBilling;
