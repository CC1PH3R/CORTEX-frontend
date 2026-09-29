import { useState } from 'react';
import { MessageSquare, Send, CheckCircle, XCircle, AlertTriangle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import SMSTable from './components/SMSTable';
import { StatCard } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import PageHeader from '@/components/ui/PageHeader';
import { useSmsCapabilityQuery, useSmsHistoryQuery } from '@/hooks/queries/useSms';
import SMSService from '@/services/admin/sms.service';
import useToast from '@/hooks/useToast';

export default function SMS() {
  const navigate = useNavigate();
  const toast = useToast();
  const historyQuery = useSmsHistoryQuery();
  const capabilityQuery = useSmsCapabilityQuery();
  const smsState = capabilityQuery.data;
  const [resuming, setResuming] = useState(false);
  const messages = historyQuery.data ?? [];
  const loading = historyQuery.isLoading;

  const confirmTopUp = async () => {
    try {
      setResuming(true);
      await SMSService.resume();
      await capabilityQuery.refetch();
      toast.success('SMS resumed. The next message will confirm the balance.');
    } catch {
      toast.error('Could not resume SMS. Try again.');
    } finally {
      setResuming(false);
    }
  };

  const statusCounts = messages.reduce((acc: Record<string, number>, msg) => {
    acc[msg.status] = (acc[msg.status] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      <PageHeader
        title="SMS History"
        subtitle="View all sent SMS messages"
        color="blue"
        icon={<MessageSquare size={20} />}
        actions={
          <Button onClick={() => navigate('/sms/bulk')} disabled={smsState != null && smsState !== 'ready'}>
            <Send size={16} />
            Send Bulk SMS
          </Button>
        }
      />

      {smsState === 'exhausted' && (
        <div className="flex flex-col gap-3 rounded-lg border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-900/20 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700 dark:text-amber-300" />
            <div>
              <p className="text-sm font-semibold text-amber-900 dark:text-amber-100">SMS is paused</p>
              <p className="text-sm text-amber-800 dark:text-amber-200">
                Your Africa&apos;s Talking balance is depleted. Top up the account, then confirm here so messaging can resume.
              </p>
            </div>
          </div>
          <Button variant="warning" onClick={confirmTopUp} loading={resuming}>
            I&apos;ve topped up
          </Button>
        </div>
      )}

      {smsState === 'unconfigured' && (
        <div className="rounded-lg border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-900/50 p-4">
          <p className="text-sm text-gray-700 dark:text-slate-300">
            SMS is not set up for this network. Client messages are skipped until Africa&apos;s Talking is configured.
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <StatCard
          label="Total Sent"
          value={messages.length}
          color="blue"
          icon={<MessageSquare className="w-4 h-4" />}
        />
        <StatCard
          label="Delivered"
          value={statusCounts.SENT || 0}
          color="green"
          icon={<CheckCircle className="w-4 h-4" />}
        />
        <StatCard
          label="Failed"
          value={statusCounts.FAILED || 0}
          color="red"
          icon={<XCircle className="w-4 h-4" />}
        />
      </div>

      <SMSTable messages={messages} loading={loading} />
    </div>
  );
}
