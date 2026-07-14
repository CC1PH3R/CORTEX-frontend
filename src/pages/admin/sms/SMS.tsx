import { MessageSquare, Send, CheckCircle, XCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import SMSTable from './components/SMSTable';
import { StatCard } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import PageHeader from '@/components/ui/PageHeader';
import { useSmsHistoryQuery } from '@/hooks/queries/useSms';

export default function SMS() {
  const navigate = useNavigate();
  const historyQuery = useSmsHistoryQuery();
  const messages = historyQuery.data ?? [];
  const loading = historyQuery.isLoading;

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
          <Button onClick={() => navigate('/sms/bulk')}>
            <Send size={16} />
            Send Bulk SMS
          </Button>
        }
      />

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
