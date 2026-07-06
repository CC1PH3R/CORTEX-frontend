import { useEffect, useState } from 'react';
import { Users, UserPlus, RefreshCw, AlertCircle, Wifi, LayoutDashboard, Receipt } from 'lucide-react';
import DashboardService from '../../../services/admin/dashboard.service';
import { StatCard, Card, CardHeader, CardBody } from '../../../components/ui/Card';
import Button from '../../../components/ui/Button/Button';
import useToast from '../../../hooks/useToast';
import PageHeader from '../../../components/ui/PageHeader';
import RevenueChart from './components/RevenueChart';
import PackageRevenueChart from './components/PackageRevenueChart';
import FinancialTable from './components/FinancialTable';
import SystemHealthCard from './components/SystemHealthCard';
import StatsSummary from './components/StatsSummary';
import type { DashboardMetrics, DashboardFinancials, AdminSystemHealth, PackageRevenueItem } from '../../../types/api';

const Dashboard = () => {
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [financials, setFinancials] = useState<DashboardFinancials | null>(null);
  const [systemHealth, setSystemHealth] = useState<AdminSystemHealth | null>(null);
  const [packageRevenue, setPackageRevenue] = useState<PackageRevenueItem[]>([]);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  useEffect(() => {
    fetchDashboardData(false).catch(() => {});
  }, []);

  const fetchDashboardData = async (isRefresh = false) => {
    try {
      if (!isRefresh) {
        setLoading(true);
      }
      const [metricsData, financialsData, healthData, packageData] = await Promise.all([
        DashboardService.getMetrics(),
        DashboardService.getFinancials(),
        DashboardService.getSystemHealth(),
        DashboardService.getRevenueByPackage(),
      ]);
      setMetrics(metricsData);
      setFinancials(financialsData);
      setSystemHealth(healthData);
      setPackageRevenue(packageData);
    } catch (err: unknown) {
      console.error('Failed to fetch dashboard data:', err);
      if (!isRefresh) {
        toast.error('Failed to load dashboard data');
      }
      throw err;
    } finally {
      if (!isRefresh) {
        setLoading(false);
      }
    }
  };

  const handleRefresh = () => {
    toast.promise(fetchDashboardData(true), {
      loading: 'Refreshing dashboard...',
      success: 'Dashboard refreshed',
      error: 'Failed to refresh',
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard Overview"
        subtitle="Monitor your ISP business performance and system health"
        color="sky"
        icon={<LayoutDashboard size={20} />}
        actions={
          <Button variant="primary" onClick={handleRefresh}>
            <RefreshCw size={18} />
            Refresh
          </Button>
        }
      />

      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-6">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-28 bg-gray-100 dark:bg-slate-700 rounded-lg animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-6">
          <StatCard
            label="Active Clients"
            value={metrics?.clients?.active ?? '—'}
            subLabel={`${metrics?.clients?.activationRate ?? 0}% of ${metrics?.clients?.total ?? 0} total`}
            color="blue"
            icon={<Users className="w-4 h-4" />}
          />
          <StatCard
            label="New Clients"
            value={metrics?.clients?.newThisMonth ?? '—'}
            subLabel="This month"
            color="green"
            icon={<UserPlus className="w-4 h-4" />}
          />
          <StatCard
            label="Active Subscriptions"
            value={metrics?.subscriptions?.active ?? '—'}
            subLabel={
              (metrics?.subscriptions?.expiringIn7Days ?? 0) > 0
                ? `${metrics?.subscriptions?.expiringIn7Days} expiring soon`
                : 'None expiring soon'
            }
            color="purple"
            icon={<RefreshCw className="w-4 h-4" />}
          />
          <StatCard
            label="Expired Subscriptions"
            value={metrics?.subscriptions?.expired ?? '—'}
            subLabel="Total expired"
            color="amber"
            icon={<AlertCircle className="w-4 h-4" />}
          />
          <StatCard
            label="M-Pesa Delivery Rate"
            value={`${metrics?.health?.paymentDeliveryRate ?? 0}%`}
            subLabel={`${metrics?.health?.automaticPayments ?? 0} of ${metrics?.health?.totalPaymentsLast30Days ?? 0} automatic`}
            color={
              (metrics?.health?.paymentDeliveryRate ?? 0) >= 90
                ? 'green'
                : (metrics?.health?.paymentDeliveryRate ?? 0) >= 50
                ? 'amber'
                : 'red'
            }
            icon={<Wifi className="w-4 h-4" />}
          />
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          <div className="lg:col-span-3 h-72 bg-gray-100 dark:bg-slate-700 rounded-lg animate-pulse" />
          <div className="lg:col-span-2 h-72 bg-gray-100 dark:bg-slate-700 rounded-lg animate-pulse" />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          <div className="lg:col-span-3">
            <RevenueChart data={financials?.dailyData ?? []} />
          </div>
          <div className="lg:col-span-2">
            <PackageRevenueChart data={packageRevenue} />
          </div>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-96 bg-gray-100 dark:bg-slate-700 rounded-lg animate-pulse" />
          <div className="h-96 bg-gray-100 dark:bg-slate-700 rounded-lg animate-pulse" />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="shadow-none lg:col-span-2">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="p-2 bg-sky-50 dark:bg-sky-900/30 rounded-lg">
                  <Receipt className="h-5 w-5 text-sky-600 dark:text-sky-400" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-800 dark:text-slate-200">Financial Activity</h3>
                  <p className="text-sm text-gray-500 dark:text-slate-400">Last 30 days</p>
                </div>
              </div>
            </CardHeader>
            <CardBody>
              {financials?.summary && <StatsSummary summary={financials.summary} />}
              {(financials?.dailyData?.length ?? 0) > 0 ? (
                <FinancialTable data={financials?.dailyData ?? []} />
              ) : (
                <div className="text-center py-8 text-sm text-gray-400 dark:text-slate-500">
                  No financial data available
                </div>
              )}
            </CardBody>
          </Card>

          <SystemHealthCard healthData={systemHealth ?? undefined} />
        </div>
      )}
    </div>
  );
};

export default Dashboard;
