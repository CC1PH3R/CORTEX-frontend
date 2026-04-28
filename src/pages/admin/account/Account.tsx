import { useState, useEffect } from 'react';
import { CreditCard } from 'lucide-react';
import billingService from '../../../services/admin/billing.service';
import PageHeader from '../../../components/ui/PageHeader';
import AccountInfoCard from './components/AccountInfoCard';
import CurrentBillingCard from './components/CurrentBillingCard';
import BillingSummaryCard from './components/BillingSummaryCard';
import BillingHistoryTable from './components/BillingHistoryTable';
import PlanCard from './components/PlanCard';
import useToast from '../../../hooks/useToast';
import { extractApiError } from '../../../services/utils';
import type { AccountInfo, CurrentBillingData, BillingSummaryData, BillingHistoryItem } from '../../../types/api';

const Account = () => {
  const [loading, setLoading] = useState(true);
  const [accountInfo, setAccountInfo] = useState<AccountInfo | null>(null);
  const [currentBilling, setCurrentBilling] = useState<CurrentBillingData | null>(null);
  const [billingSummary, setBillingSummary] = useState<BillingSummaryData | null>(null);
  const [billingHistory, setBillingHistory] = useState<BillingHistoryItem[]>([]);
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
    } catch (error: unknown) {
      console.error('Failed to fetch account data:', error);
      toast.error(extractApiError(error, 'Failed to load account information'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-9xl mx-auto space-y-6">
      <PageHeader
        title="Account & Billing"
        subtitle="Your account details and billing history"
        color="purple"
        icon={<CreditCard size={20} />}
      />

      {/* Row 1: Account info + Plan */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <AccountInfoCard accountInfo={accountInfo ?? undefined} loading={loading} />
        <PlanCard subscriptionTier={accountInfo?.tenant?.subscriptionTier} loading={loading} />
      </div>

      {/* Row 2: Current billing + Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <CurrentBillingCard billing={currentBilling ?? undefined} loading={loading} />
        <BillingSummaryCard summary={billingSummary ?? undefined} loading={loading} />
      </div>

      <BillingHistoryTable history={billingHistory} loading={loading} />
    </div>
  );
};

export default Account;
