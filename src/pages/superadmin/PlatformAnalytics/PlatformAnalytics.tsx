import type { ReactNode } from 'react';
import EmptyState from '@/components/ui/EmptyState';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { Card, CardHeader, CardBody } from '@/components/ui/Card';
import AnalyticsSummaryCard from './components/AnalyticsSummaryCard';
import TenantGrowthChart from './components/TenantGrowthChart';
import MetricsGrid from './components/MetricsGrid';
import { TrendingUp, Users, Building2, DollarSign, Activity, AlertCircle } from 'lucide-react';
import { formatNumber, formatCurrency } from '@/utils/formatters';
import PageHeader from '@/components/ui/PageHeader';
import { usePlatformAnalyticsQuery } from '@/hooks/queries/usePlatformDashboard';

type SummaryCard = {
  label: string;
  value: string | number;
  subLabel?: string;
  icon: ReactNode;
  color: 'blue' | 'green' | 'amber' | 'gray' | 'red' | 'purple' | 'orange';
};

const PlatformAnalytics = () => {
  const { data: analytics, isLoading: loading, isError } = usePlatformAnalyticsQuery();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <LoadingSpinner size="lg" text="Loading platform analytics..." />
      </div>
    );
  }

  if (isError || !analytics) {
    return (
      <EmptyState
        icon={<AlertCircle size={48} />}
        title="No analytics data available"
      />
    );
  }

  const { overview, growth } = analytics;

  const activeRate =
    overview.totalTenants > 0
      ? ((overview.activeTenants / overview.totalTenants) * 100).toFixed(1)
      : 0;

  const clientsPerTenant =
    overview.activeTenants > 0 ? Math.round(overview.activeClients / overview.activeTenants) : 0;

  const summaryCards: SummaryCard[] = [
    {
      label: 'Total Tenants',
      value: overview.totalTenants,
      subLabel: `${overview.activeTenants} active (${activeRate}%)`,
      icon: <Building2 size={24} />,
      color: 'blue',
    },
    {
      label: 'Active Clients',
      value: formatNumber(overview.activeClients),
      subLabel: `${formatNumber(overview.totalClients)} total clients`,
      icon: <Users size={24} />,
      color: 'green',
    },
    {
      label: 'Total Payments',
      value: formatNumber(overview.totalPayments),
      subLabel: `${formatCurrency(overview.monthlyRevenue, 'KSH', 0)} this month`,
      icon: <DollarSign size={24} />,
      color: 'purple',
    },
    {
      label: 'Avg Clients/Tenant',
      value: clientsPerTenant,
      subLabel: 'Active clients per tenant',
      icon: <Activity size={24} />,
      color: 'amber',
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Platform Analytics"
        subtitle="Performance metrics across all tenants"
        color="purple"
        icon={<TrendingUp size={20} />}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {summaryCards.map((card, index) => (
          <AnalyticsSummaryCard key={index} {...card} />
        ))}
      </div>

      <MetricsGrid overview={overview} />

      {growth && growth.length > 0 && <TenantGrowthChart data={growth} />}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader
            title="Platform Health"
            icon={<Activity size={20} className="text-green-600" />}
          />
          <CardBody>
            <div className="space-y-4">
              <div className="flex justify-between items-center pb-3 border-b border-gray-100 dark:border-slate-700/50">
                <span className="text-sm text-gray-600 dark:text-slate-400">Tenant Status</span>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-green-600">{overview.activeTenants} Active</span>
                  <span className="text-xs text-gray-400 dark:text-slate-500">•</span>
                  <span className="text-sm font-medium text-yellow-600">
                    {overview.suspendedTenants} Suspended
                  </span>
                </div>
              </div>
              <div className="flex justify-between items-center pb-3 border-b border-gray-100 dark:border-slate-700/50">
                <span className="text-sm text-gray-600 dark:text-slate-400">Active Rate</span>
                <span className="text-sm font-medium text-gray-900 dark:text-slate-100">{activeRate}%</span>
              </div>
              <div className="flex justify-between items-center pb-3 border-b border-gray-100 dark:border-slate-700/50">
                <span className="text-sm text-gray-600 dark:text-slate-400">Total Admin Users</span>
                <span className="text-sm font-medium text-gray-900 dark:text-slate-100">
                  {overview.totalUsers}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600 dark:text-slate-400">Avg Clients per Tenant</span>
                <span className="text-sm font-medium text-gray-900 dark:text-slate-100">
                  {clientsPerTenant}
                </span>
              </div>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader
            title="Revenue Insights"
            icon={<TrendingUp size={20} className="text-green-600" />}
          />
          <CardBody>
            <div className="space-y-4">
              <div className="flex justify-between items-center pb-3 border-b border-gray-100 dark:border-slate-700/50">
                <span className="text-sm text-gray-600 dark:text-slate-400">Monthly Revenue</span>
                <span className="text-sm font-bold text-gray-900 dark:text-slate-100">
                  {formatCurrency(overview.monthlyRevenue, 'KSH', 0)}
                </span>
              </div>
              <div className="flex justify-between items-center pb-3 border-b border-gray-100 dark:border-slate-700/50">
                <span className="text-sm text-gray-600 dark:text-slate-400">Total Payments Processed</span>
                <span className="text-sm font-medium text-gray-900 dark:text-slate-100">
                  {formatNumber(overview.totalPayments)}
                </span>
              </div>
              <div className="flex justify-between items-center pb-3 border-b border-gray-100 dark:border-slate-700/50">
                <span className="text-sm text-gray-600 dark:text-slate-400">
                  Active Clients Generating Revenue
                </span>
                <span className="text-sm font-medium text-gray-900 dark:text-slate-100">
                  {formatNumber(overview.activeClients)}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600 dark:text-slate-400">Revenue per Active Client</span>
                <span className="text-sm font-medium text-gray-900 dark:text-slate-100">
                  {overview.activeClients > 0
                    ? formatCurrency(Math.round(overview.monthlyRevenue / overview.activeClients), 'KSH', 0)
                    : formatCurrency(0, 'KSH', 0)}
                </span>
              </div>
            </div>
          </CardBody>
        </Card>
      </div>

      <Card className="bg-blue-50 border-blue-200">
        <CardBody>
          <p className="text-sm text-blue-800">
            <span className="font-medium">Note:</span> Analytics update automatically when tenants,
            billing cycles, or platform metrics change. Metrics include all tenants regardless of
            status.
          </p>
        </CardBody>
      </Card>
    </div>
  );
};

export default PlatformAnalytics;
