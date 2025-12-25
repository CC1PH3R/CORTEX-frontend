import { useState, useEffect } from 'react';
import { RefreshCw } from 'lucide-react';
import SubscriptionService from '../../../services/admin/subscription.service';
import SubscriptionTable from './components/SubscriptionTable';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import toast from 'react-hot-toast';

export default function Subscriptions() {
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchSubscriptions();
  }, []);

  const fetchSubscriptions = async () => {
    try {
      setLoading(true);
      const response = await SubscriptionService.getAll();
      
      // Process subscriptions data
      let processedSubs = [];
      if (response && response.data) {
        processedSubs = Array.isArray(response.data) ? response.data : [response.data];
      }
      
      setSubscriptions(processedSubs);
    } catch (error) {
      console.error('Error fetching subscriptions:', error);
      toast.error('Failed to load subscriptions');
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    try {
      setRefreshing(true);
      await fetchSubscriptions();
      toast.success('Subscriptions refreshed');
    } catch (error) {
      console.error('Error refreshing subscriptions:', error);  
      toast.error('Failed to refresh subscriptions');
    } finally {
      setRefreshing(false);
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Subscriptions</h1>
          <p className="text-gray-600 mt-1">
            View all active and expired subscriptions. Subscriptions are created automatically when payments are received and processed.
          </p>
        </div>
        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          <RefreshCw size={20} className={refreshing ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <p className="text-sm text-gray-500 mb-1">Total Subscriptions</p>
          <p className="text-3xl font-bold text-gray-900">{subscriptions.length}</p>
        </div>
        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <p className="text-sm text-gray-500 mb-1">Active</p>
          <p className="text-3xl font-bold text-green-600">
            {subscriptions.filter(s => s.status === 'ACTIVE').length}
          </p>
        </div>
        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <p className="text-sm text-gray-500 mb-1">Expired</p>
          <p className="text-3xl font-bold text-gray-600">
            {subscriptions.filter(s => s.status === 'EXPIRED').length}
          </p>
        </div>
      </div>

      {/* Table */}
      <SubscriptionTable subscriptions={subscriptions} />
    </div>
  );
}