// pages/Dashboard.jsx
import { useEffect, useState } from 'react';
import DashboardService from '../../../services/admin/dashboard.service';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import MetricCard from './components/MetricCard';
import FinancialTable from './components/FinancialTable';
import SystemHealthCard from './components/SystemHealthCard';
import StatsSummary from './components/StatsSummary';
import { Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const [metrics, setMetrics] = useState(null);
  const [financials, setFinancials] = useState(null);
  const [systemHealth, setSystemHealth] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showData, setShowData] = useState(false);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);

      // Fetch all data in parallel
      const [metricsData, financialsData, healthData] = await Promise.all([
        DashboardService.getMetrics(),
        DashboardService.getFinancials(),
        DashboardService.getSystemHealth()
      ]);

      setMetrics(metricsData);
      setFinancials(financialsData);
      setSystemHealth(healthData);
    } catch (err) {
      console.error('Failed to fetch dashboard data:', err);
      toast.error('Failed to load dashboard data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-gray-50">
        <LoadingSpinner size="lg" text="Loading dashboard..." />
      </div>
    );
  }

  // Format currency for display
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-KE', {
      style: 'currency',
      currency: 'KES',
      minimumFractionDigits: 0,
      maximumFractionDigits: 2
    }).format(amount);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <main className="max-w-9xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        
        {/* Page Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Dashboard Overview</h1>
            <p className="mt-1 text-sm text-gray-600">
              Monitor your ISP business performance and system health
            </p>
          </div>
          
          {/* Privacy Toggle */}
          <button
            onClick={() => setShowData(!showData)}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            title={showData ? "Hide dashboard data" : "Show dashboard data"}
          >
            {showData ? (
              <>
                <EyeOff className="w-5 h-5 text-gray-600" />
                <span className="text-sm font-medium text-gray-700">Hide Data</span>
              </>
            ) : (
              <>
                <Eye className="w-5 h-5 text-gray-600" />
                <span className="text-sm font-medium text-gray-700">Show Data</span>
              </>
            )}
          </button>
        </div>

        {/* Blurred/Hidden State */}
        {!showData && (
          <div className="flex flex-col items-center justify-center py-20">
            <EyeOff className="w-16 h-16 text-gray-400 mb-4" />
            <h2 className="text-xl font-semibold text-gray-700 mb-2">Dashboard Data Hidden</h2>
            <p className="text-gray-500">Click "Show Data" to reveal your dashboard metrics</p>
          </div>
        )}

        {/* Dashboard Content - Only shown when showData is true */}
        {showData && (
          <>
            {/* Metric Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <MetricCard
            title="Active Clients"
            value={metrics?.clients?.active}
            subtitle={`${metrics?.clients?.activationRate}% of ${metrics?.clients?.total} total`}
            bgColor="bg-blue-50"
          />
          
          <MetricCard
            title="Monthly Revenue"
            value={formatCurrency(metrics?.revenue?.currentMonth || 0)}
            subtitle={`${metrics?.revenue?.pendingCount} pending payments`}
            bgColor="bg-green-50"
          />
          
          <MetricCard
            title="Active Subscriptions"
            value={metrics?.subscriptions?.active}
            subtitle={`${metrics?.subscriptions?.expiringIn7Days} expiring soon`}
            bgColor="bg-purple-50"
          />
          
          <MetricCard
            title="M-Pesa Delivery Rate"
            value={`${metrics?.health?.paymentDeliveryRate ?? 0}%`}
            subtitle={`${metrics?.health?.automaticPayments ?? 0} of ${metrics?.health?.totalPaymentsLast30Days ?? 0} automatic payments`}
            bgColor="bg-yellow-50"
          />
        </div>

        {/* Secondary Metrics Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <h3 className="text-xs font-medium text-gray-600 uppercase tracking-wider mb-2">
              New Clients (This Month)
            </h3>
            <p className="text-2xl font-bold text-gray-900">
              {metrics?.clients?.newThisMonth || 0}
            </p>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <h3 className="text-xs font-medium text-gray-600 uppercase tracking-wider mb-2">
              Pending Revenue
            </h3>
            <p className="text-2xl font-bold text-gray-900">
              {formatCurrency(metrics?.revenue?.pending || 0)}
            </p>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <h3 className="text-xs font-medium text-gray-600 uppercase tracking-wider mb-2">
              Expired Subscriptions
            </h3>
            <p className="text-2xl font-bold text-gray-900">
              {metrics?.subscriptions?.expired || 0}
            </p>
          </div>
        </div>

        {/* Financial Activity Section */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 mb-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Financial Activity (Last 30 Days)
          </h2>
          
          {/* Summary Cards */}
          {financials?.summary && (
            <StatsSummary summary={financials.summary} />
          )}

          {/* Daily Breakdown Table */}
          {financials?.dailyData && financials.dailyData.length > 0 ? (
            <FinancialTable data={financials.dailyData} />
          ) : (
            <div className="text-center py-8 text-gray-500">
              No financial data available
            </div>
          )}
        </div>

        {/* System Health */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1">
            <SystemHealthCard healthData={systemHealth} />
          </div>

          {/* Quick Actions */}
          <div className="lg:col-span-2 bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <h3 className="text-lg font-semibold mb-4">Quick Actions</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <a
                href="/clients"
                className="p-4 border border-gray-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-all group"
              >
                <h4 className="font-semibold text-gray-900 group-hover:text-blue-700">
                  Manage Clients
                </h4>
                <p className="text-sm text-gray-600 mt-1">
                  View and manage client accounts
                </p>
              </a>

              <a
                href="/subscriptions"
                className="p-4 border border-gray-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-all group"
              >
                <h4 className="font-semibold text-gray-900 group-hover:text-blue-700">
                  Subscriptions
                </h4>
                <p className="text-sm text-gray-600 mt-1">
                  Handle renewals and expirations
                </p>
              </a>

              <a
                href="/transactions"
                className="p-4 border border-gray-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-all group"
              >
                <h4 className="font-semibold text-gray-900 group-hover:text-blue-700">
                  Payments
                </h4>
                <p className="text-sm text-gray-600 mt-1">
                  Review payment transactions
                </p>
              </a>

              <a
                href="/mikrotik"
                className="p-4 border border-gray-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-all group"
              >
                <h4 className="font-semibold text-gray-900 group-hover:text-blue-700">
                  MikroTik Sync
                </h4>
                <p className="text-sm text-gray-600 mt-1">
                  Sync with router settings
                </p>
              </a>
            </div>
          </div>
        </div>
          </>
        )}

      </main>
    </div>
  );
};

export default Dashboard;