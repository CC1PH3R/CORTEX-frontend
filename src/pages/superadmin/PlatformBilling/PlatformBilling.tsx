import { useState, useEffect } from 'react';
import { billingService } from '../../../services/superadmin';
import useToast from '../../../hooks/useToast';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import EmptyState from '../../../components/ui/EmptyState';
import Button from '../../../components/ui/Button/Button';
import BillingSummaryCard from './components/BillingSummaryCard';
import TenantRevenueTable from './components/TenantRevenueTable';
import TenantBillingModal from './components/TenantBillingModal';
import { RefreshCw, DollarSign, TrendingUp, Users, AlertCircle } from 'lucide-react';

const PlatformBilling = () => {
  const toast = useToast();
  const [billingData, setBillingData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selectedTenant, setSelectedTenant] = useState<any>(null);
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

  const handleViewTenantBilling = (tenant: any) => {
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

  // Calculate summary metrics
  const summaryCards = [
    {
      label: 'Total Monthly Revenue',
      value: `KSH ${summary.totalRevenue.toLocaleString()}`,
      icon: <DollarSign size={24} />,
      color: 'green',
      subLabel: 'Expected revenue this month',
    },
    {
      label: 'Active Tenants',
      value: summary.totalTenants,
      icon: <Users size={24} />,
      color: 'blue',
      subLabel: `${tenants.filter((t: any) => t.activeClients > 0).length} with active clients`,
    },
    {
      label: 'Total Active Clients',
      value: summary.totalActiveClients.toLocaleString(),
      icon: <TrendingUp size={24} />,
      color: 'purple',
      subLabel: 'Across all tenants',
    },
    {
      label: 'Avg Revenue/Tenant',
      value: `KSH ${Math.round(summary.averageRevenuePerTenant).toLocaleString()}`,
      icon: <DollarSign size={24} />,
      color: 'amber',
      subLabel: 'Average monthly billing',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Platform Billing</h1>
          <p className="text-gray-600 mt-1">Monthly revenue from all tenants</p>
        </div>
        <Button
          variant="outline"
          icon={<RefreshCw size={16} />}
          onClick={loadBillingData}
          loading={loading}
        >
          Refresh Data
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {summaryCards.map((card, index) => (
          <BillingSummaryCard key={index} {...card as any} />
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