import { CreditCard } from 'lucide-react';
import PageHeader from '@/components/ui/PageHeader';
import AccountInfoCard from './components/AccountInfoCard';
import CurrentBillingCard from './components/CurrentBillingCard';
import BillingHistoryTable from './components/BillingHistoryTable';
import PlanCard from './components/PlanCard';
import ReferralCard from './components/ReferralCard';
import {
  useAccountBillingHistoryQuery,
  useAccountCurrentBillingQuery,
  useAccountInfoQuery,
  useAccountReferralQuery,
} from '@/hooks/queries/useAccount';

const Account = () => {
  const infoQuery = useAccountInfoQuery();
  const billingQuery = useAccountCurrentBillingQuery();
  const historyQuery = useAccountBillingHistoryQuery(12);
  const referralQuery = useAccountReferralQuery();

  const loading = infoQuery.isLoading || billingQuery.isLoading || historyQuery.isLoading;
  const accountInfo = infoQuery.data ?? null;
  const currentBilling = billingQuery.data ?? null;
  const billingHistory = historyQuery.data ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Account & Billing"
        subtitle="Your account details and billing history"
        color="purple"
        icon={<CreditCard size={20} />}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <AccountInfoCard accountInfo={accountInfo ?? undefined} loading={loading} />
        <PlanCard subscriptionTier={accountInfo?.tenant?.subscriptionTier} loading={loading} />
      </div>

      <ReferralCard referral={referralQuery.data} loading={referralQuery.isLoading} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <CurrentBillingCard billing={currentBilling ?? undefined} loading={loading} />
        <BillingHistoryTable history={billingHistory} loading={loading} />
      </div>
    </div>
  );
};

export default Account;
