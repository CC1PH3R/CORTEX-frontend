// pages/Dashboard.jsx
import { useEffect, useState } from 'react';
import DashboardService from '../../services/dashboard.service';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import MetricCard from './components/MetricCard';
import FinancialTable from './components/FinancialTable';
import SystemHealthCard from './components/SystemHealthCard';
import StatsSummary from './components/StatsSummary';
<<<<<<< HEAD
import toast from 'react-hot-toast';
=======
>>>>>>> f2f2dd6f5e7fc815a80e0aecc2ad15a65b0c20ee

const Dashboard = () => {
  const [metrics, setMetrics] = useState(null);
  const [financials, setFinancials] = useState(null);
  const [systemHealth, setSystemHealth] = useState(null);
  const [loading, setLoading] = useState(true);
<<<<<<< HEAD
=======
  const [error, setError] = useState(null);
>>>>>>> f2f2dd6f5e7fc815a80e0aecc2ad15a65b0c20ee

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
<<<<<<< HEAD
=======
      setError(null);
>>>>>>> f2f2dd6f5e7fc815a80e0aecc2ad15a65b0c20ee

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
<<<<<<< HEAD
      toast.error('Failed to load dashboard data. Please try again.');
=======
      setError('Failed to load dashboard data. Please try again.');
>>>>>>> f2f2dd6f5e7fc815a80e0aecc2ad15a65b0c20ee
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

<<<<<<< HEAD
=======
  // Error state
  if (error) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-gray-50">
        <div className="text-center max-w-md">
          <div className="bg-red-50 border border-red-200 rounded-lg p-6">
            <p className="text-red-600 font-semibold mb-4">{error}</p>
            <button
              onClick={fetchDashboardData}
              className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition-colors"
            >
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

>>>>>>> f2f2dd6f5e7fc815a80e0aecc2ad15a65b0c20ee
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
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">Dashboard Overview</h1>
          <p className="mt-1 text-sm text-gray-600">
            Monitor your ISP business performance and system health
          </p>
        </div>

        {/* Key Metrics Grid */}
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
            title="Payment Success Rate"
            value={`${metrics?.health?.paymentSuccessRate}%`}
            subtitle={`${metrics?.health?.completedPaymentsLast30Days} of ${metrics?.health?.totalPaymentsLast30Days} completed`}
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

      </main>
    </div>
  );
};

export default Dashboard;