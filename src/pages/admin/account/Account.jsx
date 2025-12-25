import { useState, useEffect } from 'react';
import { RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';
import billingService from '../../../services/admin/billing.service';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import AccountInfoCard from './components/AccountInfoCard';
import CurrentBillingCard from './components/CurrentBillingCard';
import BillingSummaryCard from './components/BillingSummaryCard';
import BillingHistoryTable from './components/BillingHistoryTable';

const Account = () => {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [accountInfo, setAccountInfo] = useState(null);
  const [currentBilling, setCurrentBilling] = useState(null);
  const [billingSummary, setBillingSummary] = useState(null);
  const [billingHistory, setBillingHistory] = useState([]);

  // Fetch all data
  const fetchData = async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      // Parallel fetch for better performance
      const [accountRes, currentRes, summaryRes, historyRes] = await Promise.all([
        billingService.getAccountInfo(),
        billingService.getCurrentBilling(),
        billingService.getBillingSummary(),
        billingService.getBillingHistory(12)
      ]);

      setAccountInfo(accountRes.data);
      setCurrentBilling(currentRes.data);
      setBillingSummary(summaryRes.data);
      setBillingHistory(historyRes.data);

      if (isRefresh) {
        toast.success('Data refreshed successfully');
      }

    } catch (error) {
      console.error('Failed to fetch account data:', error);
      toast.error(error.response?.data?.error || 'Failed to load account information');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-8rem)]">
        <LoadingSpinner size="lg" text="Loading account information..." />
      </div>
    );
  }

  return (
    <div className="p-6 max-w-9xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Account & Billing</h1>
          <p className="text-sm text-gray-600 mt-1">
            Manage your account information and view billing details
          </p>
        </div>
        
        <button
          onClick={() => fetchData(true)}
          disabled={refreshing}
          className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <RefreshCw size={16} className={refreshing ? 'animate-spin' : ''} />
          <span className="text-sm font-medium">Refresh</span>
        </button>
      </div>

      {/* Account Info Section */}
      <div className="mb-6">
        <AccountInfoCard accountInfo={accountInfo} />
      </div>

      {/* Billing Section */}
      <div className="space-y-6">
        {/* Current Billing */}
        <CurrentBillingCard billing={currentBilling} />

        {/* Billing Summary */}
        <BillingSummaryCard summary={billingSummary} />

        {/* Billing History */}
        <BillingHistoryTable history={billingHistory} />
      </div>
    </div>
  );
};

export default Account;