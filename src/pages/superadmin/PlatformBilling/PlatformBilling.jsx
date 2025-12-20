import { useState, useEffect } from 'react';
import { billingService } from '../../../services/superadmin';
import toast from 'react-hot-toast';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import BillingSummaryCard from './components/BillingSummaryCard';
import TenantRevenueTable from './components/TenantRevenueTable';
import TenantBillingModal from './components/TenantBillingModal';
import { DollarSign, TrendingUp, Users, AlertCircle } from 'lucide-react';

const PlatformBilling = () => {
  const [billingData, setBillingData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedTenant, setSelectedTenant] = useState(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    loadBillingData();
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

  const handleViewTenantBilling = (tenant) => {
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
      <div className="flex flex-col items-center justify-center min-h-screen text-gray-500">
        <AlertCircle size={48} className="mb-4" />
        <p>No billing data available</p>
      </div>
    );
  }

  const { summary, tenants } = billingData;

  // Calculate summary metrics
  const summaryCards = [
    {
      title: 'Total Monthly Revenue',
      value: `KSH ${summary.totalRevenue.toLocaleString()}`,
      icon: DollarSign,
      color: 'green',
      description: 'Expected revenue this month'
    },
    {
      title: 'Active Tenants',
      value: summary.totalTenants,
      icon: Users,
      color: 'blue',
      description: `${tenants.filter(t => t.activeClients > 0).length} with active clients`
    },
    {
      title: 'Total Active Clients',
      value: summary.totalActiveClients.toLocaleString(),
      icon: TrendingUp,
      color: 'purple',
      description: 'Across all tenants'
    },
    {
      title: 'Avg Revenue/Tenant',
      value: `KSH ${Math.round(summary.averageRevenuePerTenant).toLocaleString()}`,
      icon: DollarSign,
      color: 'orange',
      description: 'Average monthly billing'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Platform Billing</h1>
          <p className="text-gray-600 mt-1">Monthly revenue from all tenants</p>
        </div>
        <button
          onClick={loadBillingData}
          className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm font-medium"
        >
          Refresh Data
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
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