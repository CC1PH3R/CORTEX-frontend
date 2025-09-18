import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

// Improved MetricCard component with better data handling
const MetricCard = ({ title, value, bgColor }) => {
  const formatValue = (val) => {

    console.log(`Formatting value for ${title}:`, val, typeof val);
    // More direct number formatting
    if (val === null || val === undefined) return 'N/A';
      
    // Directly use toLocaleString for numbers
    return typeof val === 'number' 
      ? val.toLocaleString('en-US', {
          minimumFractionDigits: 0,
          maximumFractionDigits: 2
        })
      : String(val);
};

  return (
    <div className={`${bgColor} p-6 rounded-lg shadow transition-all hover:shadow-md`}>
      <h3 className="text-gray-600 text-sm font-medium uppercase tracking-wider">
        {title}
      </h3>
      <p className="text-2xl font-bold mt-2 text-gray-800">
        {formatValue(value)}
      </p>
    </div>
  );
};

const FinancialTable = ({ data }) => {
  if (!data || data.length === 0) return <p className="text-gray-500">No financial data available</p>;

  return (
    <div className="mt-8 overflow-x-auto rounded-lg shadow">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Completed</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Pending</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total Revenue</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {data.map((item) => {
            const date = new Date(item.date).toLocaleDateString('en-KE', {
              year: 'numeric',
              month: 'short',
              day: 'numeric'
            });

            return (
              <tr key={item.date}>
                <td className="px-6 py-4 whitespace-nowrap">{date}</td>
                <td className="px-6 py-4 whitespace-nowrap">{item.completedPayments}</td>
                <td className="px-6 py-4 whitespace-nowrap">{item.pendingPayments}</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {item.totalRevenue.toLocaleString('en-KE', {
                    style: 'currency',
                    currency: 'KES',
                    minimumFractionDigits: 2
                  })}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

const SystemHealthCard = ({ status, lastChecked, uptime }) => {
  const getStatusColor = () => {
    switch (status) {
      case 'operational': return 'bg-green-100 text-green-800';
      case 'degraded': return 'bg-yellow-100 text-yellow-800';
      case 'down': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow">
      <h3 className="text-lg font-semibold mb-4">System Health</h3>
      <div className="space-y-4">
        <div>
          <span className="font-medium">Status: </span>
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor()}`}>
            {status?.toUpperCase() || 'UNKNOWN'}
          </span>
        </div>
        <div>
          <span className="font-medium">Last Checked: </span>
          <span>{lastChecked || 'N/A'}</span>
        </div>
        <div>
          <span className="font-medium">Uptime: </span>
          <span>{uptime || 'N/A'}</span>
        </div>
      </div>
    </div>
  );
};

const Dashboard = () => {
  const { user } = useAuth();
  const [metrics, setMetrics] = useState(null);
  const [financials, setFinancials] = useState(null);
  const [systemHealth, setSystemHealth] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [metricsResponse, financialsResponse, healthResponse]  = await Promise.all([
          axios.get('/dashboard/metrics', {
            headers: { Authorization: `Bearer ${user.token}` }
          }),
          axios.get('/dashboard/financials', {
            headers: { Authorization: `Bearer ${user.token}` }
          }),
          axios.get('/dashboard/syshealth', {
            headers: { Authorization: `Bearer ${user.token}` }
          })
        ]);

        // Direct assignment of metrics without transformation
        console.log('Raw Metrics Response:', metricsResponse.data);
        
        // Directly set the metrics from the response
        setMetrics(metricsResponse.data.metrics);
        setFinancials(financialsResponse.data);
        setSystemHealth(healthResponse.data);
        setError(null);
      } catch (error) {
        console.error('Dashboard load failed:', error);
        setError('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [user.token]);

  if (loading) return (
    <div className="flex justify-center items-center min-h-screen">
      <div className="text-center">
        <div className="animate-spin inline-block w-12 h-12 border-[4px] border-current border-t-transparent text-blue-600 rounded-full" />
        <p className="mt-4 text-gray-600">Loading dashboard data...</p>
      </div>
    </div>
  );

  if (error) return (
    <div className="flex justify-center items-center min-h-screen bg-red-50">
      <div className="text-center">
        <p className="text-red-600 font-semibold">{error}</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <main className="max-w-7xl mx-auto py-6 px-4 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <MetricCard title="Active Clients" value={metrics.activeClients} bgColor="bg-blue-100" />
          <MetricCard title="Total Revenue" value={metrics.totalRevenue} bgColor="bg-green-100" />
          <MetricCard title="Pending Payments" value={metrics.pendingPayments} bgColor="bg-yellow-100" />
          <MetricCard title="Active Subs" value={metrics.activeSubscriptions} bgColor="bg-purple-100" />
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-lg font-semibold mb-4">Recent Financial Activity</h2>
          <FinancialTable data={financials} />
        </div>

        <div className="lg:col-span-1">
            <SystemHealthCard 
              status={systemHealth?.status}
              lastChecked={systemHealth?.lastChecked && new Date(systemHealth.lastChecked).toLocaleString()}
              uptime={systemHealth?.uptime}
            />
        </div>

      </main>
    </div>
  );
};

export default Dashboard;