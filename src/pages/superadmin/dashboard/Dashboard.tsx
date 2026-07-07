import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, Users, DollarSign, TrendingUp, AlertCircle, Activity, Database } from 'lucide-react';

import { analyticsService, systemService, billingService } from '../../../services/superadmin';
import useToast from '../../../hooks/useToast';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import { Card, CardHeader, CardBody, StatCard } from '../../../components/ui/Card';
import Button from '../../../components/ui/Button/Button';
import PageHeader from '../../../components/ui/PageHeader';

import SystemHealthCard from './components/SystemHealthCard';
import TenantActivityTable from './components/TenantActivityTable';
import RevenueTrendChart from './components/RevenueTrendChart';
import { formatCurrency } from '@/utils/formatters';
import type { PlatformMetrics, SuperAdminSystemHealth, BillingOverviewData } from '../../../types/api';

const DB_ROWS: { label: string; key: keyof PlatformMetrics }[] = [
  { label: 'Tenants',  key: 'totalTenants'  },
  { label: 'Users',    key: 'totalUsers'    },
  { label: 'Clients',  key: 'totalClients'  },
  { label: 'Payments', key: 'totalPayments' },
];

const Dashboard = () => {
  const navigate = useNavigate();
  const toast = useToast();

  const [loading, setLoading] = useState(true);
  const [platformMetrics, setPlatformMetrics] = useState<PlatformMetrics | null>(null);
  const [systemHealth, setSystemHealth] = useState<SuperAdminSystemHealth | null>(null);
  const [billingOverview, setBillingOverview] = useState<BillingOverviewData | null>(null);
  const [revenueTrend, setRevenueTrend] = useState<Array<{ month: string; label: string; revenue: number }>>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setLoading(true);
    setError(null);

    try {
      const [metricsResult, healthResult, billingResult, trendResult] = await Promise.allSettled([
        analyticsService.getPlatformAnalytics(),
        systemService.getSystemHealth(),
        billingService.getBillingOverview(),
        billingService.getRevenueTrend()
      ]);

      if (metricsResult.status === 'fulfilled' && metricsResult.value.success) {
        setPlatformMetrics(metricsResult.value.data.overview);
      }
      if (healthResult.status === 'fulfilled' && healthResult.value.success) {
        setSystemHealth(healthResult.value.data);
      }
      if (billingResult.status === 'fulfilled' && billingResult.value.success) {
        setBillingOverview(billingResult.value.data);
      }
      if (trendResult.status === 'fulfilled' && trendResult.value.success) {
        setRevenueTrend(trendResult.value.data);
      }

      if (
        metricsResult.status === 'rejected' &&
        healthResult.status === 'rejected' &&
        billingResult.status === 'rejected'
      ) {
        setError('Failed to load dashboard data. Please try again.');
        toast.error('Failed to load dashboard data');
      }
    } catch (err) {
      console.error('Dashboard load error:', err);
      setError('An unexpected error occurred');
      toast.error('Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = () => {
    toast.promise(loadDashboardData(), {
      loading: 'Refreshing dashboard...',
      success: 'Dashboard refreshed',
      error: 'Failed to refresh'
    });
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <LoadingSpinner size="lg" text="Loading dashboard..." />
      </div>
    );
  }

  if (error && !platformMetrics && !systemHealth) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <AlertCircle className="h-12 w-12 text-red-500 mb-4" />
        <h3 className="text-lg font-semibold text-gray-800 dark:text-slate-200 mb-2">Failed to Load Dashboard</h3>
        <p className="text-gray-600 dark:text-slate-400 mb-4">{error}</p>
        <Button variant="success" onClick={handleRefresh}>Try Again</Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <PageHeader
        title="Platform Overview"
        subtitle="Monitor your ISP management platform"
        color="purple"
        icon={<Activity size={20} />}
        actions={
          <Button variant="success" onClick={handleRefresh}>
            <Activity size={18} />
            Refresh
          </Button>
        }
      />

      {/* Key Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="cursor-pointer" onClick={() => navigate('/superadmin/tenants')}>
          <StatCard
            label="Total Tenants"
            value={platformMetrics?.totalTenants || 0}
            subLabel={`${platformMetrics?.activeTenants || 0} active`}
            icon={<Building2 size={24} />}
            color="green"
          />
        </div>
        <StatCard
          label="Total Users"
          value={platformMetrics?.totalUsers || 0}
          subLabel="Admin accounts"
          icon={<Users size={24} />}
          color="blue"
        />
        <StatCard
          label="Total Clients"
          value={platformMetrics?.totalClients || 0}
          subLabel={`${platformMetrics?.activeClients || 0} active`}
          icon={<Users size={24} />}
          color="purple"
        />
        <div className="cursor-pointer" onClick={() => navigate('/superadmin/billing')}>
          <StatCard
            label="Monthly Revenue"
            value={formatCurrency(billingOverview?.summary?.totalRevenue || 0, 'KSH', 0)}
            subLabel="This month"
            icon={<DollarSign size={24} />}
            color="amber"
          />
        </div>
      </div>

      {/* 12-Month Revenue Trend */}
      <RevenueTrendChart data={revenueTrend} loading={loading} />

      {/* System Health & Database Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SystemHealthCard
          health={systemHealth ?? undefined}
          onViewDetails={() => navigate('/superadmin/system')}
        />

        <Card className="shadow-none">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-50 dark:bg-green-900/30 rounded-lg">
                  <Database className="h-5 w-5 text-green-600 dark:text-green-400" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-800 dark:text-slate-200">Database</h3>
                  <p className="text-sm text-gray-500 dark:text-slate-400">Record counts</p>
                </div>
              </div>
              <span className="px-2 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-xs font-medium rounded">
                Connected
              </span>
            </div>
          </CardHeader>
          <CardBody>
            <div className="space-y-3">
              {DB_ROWS.map(({ label, key }) => (
                <div key={key} className="flex justify-between items-center">
                  <span className="text-sm text-gray-600 dark:text-slate-400">{label}</span>
                  <span className="text-sm font-medium text-gray-800 dark:text-slate-200">
                    {platformMetrics?.[key] || 0}
                  </span>
                </div>
              ))}
            </div>
          </CardBody>
        </Card>
      </div>

      {/* Recent Tenant Activity */}
      <Card className="shadow-none">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
                <div className="p-2 bg-green-50 dark:bg-green-900/30 rounded-lg">
                <TrendingUp className="h-5 w-5 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-800 dark:text-slate-200">Tenant Activity</h3>
                <p className="text-sm text-gray-500 dark:text-slate-400">Recent tenant metrics</p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate('/superadmin/tenants')}
              className="text-green-600 hover:text-green-700"
            >
              View All →
            </Button>
          </div>
        </CardHeader>
        <CardBody noPadding>
          <TenantActivityTable tenants={billingOverview?.tenants || []} />
        </CardBody>
      </Card>
    </div>
  );
};

export default Dashboard;
