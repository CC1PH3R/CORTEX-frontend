import { useState, useEffect } from 'react';
import { MessageSquare, Send, CheckCircle, XCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import SMSService from '../../../services/admin/sms.service';
import SMSTable from './components/SMSTable';
import { StatCard } from '../../../components/ui/Card';
import { Button } from '../../../components/ui/Button';
import useToast from '../../../hooks/useToast';

type SMSRow = { id: number; recipient: string; message: string; status: string; createdAt: string };

export default function SMS() {
  const navigate = useNavigate();
  const [messages, setMessages] = useState<SMSRow[]>([]);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  useEffect(() => {
    fetchMessages();
  }, []);

  const fetchMessages = async () => {
    try {
      setLoading(true);
      const response = await SMSService.getHistory();
      const smsData = response?.data ?? response?.sms ?? response;
      setMessages(Array.isArray(smsData) ? (smsData as SMSRow[]) : []);
    } catch (error: unknown) {
      console.error('Error fetching SMS history:', error);
      toast.error('Failed to load SMS history');
      setMessages([]);
    } finally {
      setLoading(false);
    }
  };

  const statusCounts = messages.reduce((acc: Record<string, number>, msg) => {
    acc[msg.status] = (acc[msg.status] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-slate-100">SMS History</h1>
          <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">View all sent SMS messages</p>
        </div>
        <Button onClick={() => navigate('/sms/bulk')}>
          <Send size={16} />
          Send Bulk SMS
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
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

      {/* Table with search/filter/pagination built in */}
      <SMSTable messages={messages} loading={loading} />
    </div>
  );
}
