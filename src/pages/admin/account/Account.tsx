import { useState, useEffect } from 'react';
import billingService from '../../../services/admin/billing.service';
import AccountInfoCard from './components/AccountInfoCard';
import CurrentBillingCard from './components/CurrentBillingCard';
import BillingSummaryCard from './components/BillingSummaryCard';
import BillingHistoryTable from './components/BillingHistoryTable';
import useToast from '../../../hooks/useToast';

const Account = () => {
  const [loading, setLoading] = useState(true);
  const [accountInfo, setAccountInfo] = useState<any>(null);
  const [currentBilling, setCurrentBilling] = useState<any>(null);
  const [billingSummary, setBillingSummary] = useState<any>(null);
  const [billingHistory, setBillingHistory] = useState<any[]>([]);
  const toast = useToast();

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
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
    } catch (error: any) {
      console.error('Failed to fetch account data:', error);
      toast.error(error.response?.data?.error || 'Failed to load account information');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-9xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Account & Billing</h1>
        <p className="text-sm text-gray-500 mt-1">Your account details and billing history</p>
      </div>

      <AccountInfoCard accountInfo={accountInfo} loading={loading} />
      <CurrentBillingCard billing={currentBilling} loading={loading} />
      <BillingSummaryCard summary={billingSummary} loading={loading} />
      <BillingHistoryTable history={billingHistory} loading={loading} />
    </div>
  );
};

export default Account;
