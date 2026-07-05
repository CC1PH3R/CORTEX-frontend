import { useState, useEffect, useMemo } from 'react';
import { RefreshCw, Calendar } from 'lucide-react';
import PageHeader from '../../../components/ui/PageHeader';
import SubscriptionService from '../../../services/admin/subscription.service';
import SubscriptionTable from './components/SubscriptionTable';
import { Button } from '../../../components/ui/Button';
import { StatCard } from '../../../components/ui/Card';
import useToast from '../../../hooks/useToast';
import type { Subscription } from '../../../types/models';

export default function Subscriptions() {
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  
  // Filter states
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [dateRange, setDateRange] = useState('current_month');
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState('');

  const toast = useToast();

  const periodLabel = useMemo(() => {
    const map = {
      current_month: 'This month',
      last_month: 'Last month',
      last_3_months: 'Last 3 months',
      custom: 'Custom range',
      all: 'All time',
    };
    return (map as Record<string, string>)[dateRange] || 'Selected period';
  }, [dateRange]);

  const getDateRangeParams = () => {
    const now = new Date();
    let startDate, endDate;

    switch (dateRange) {
      case 'current_month':
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0);
        break;
      case 'last_month':
        startDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        endDate = new Date(now.getFullYear(), now.getMonth(), 0);
        break;
      case 'last_3_months':
        startDate = new Date(now.getFullYear(), now.getMonth() - 3, 1);
        endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0);
        break;
      case 'custom':
        if (customStartDate) startDate = new Date(customStartDate);
        if (customEndDate) endDate = new Date(customEndDate);
        break;
      case 'all':
      default:
        startDate = null;
        endDate = null;
    }

    return {
      startDate: startDate ? startDate.toISOString().split('T')[0] : null,
      endDate: endDate ? endDate.toISOString().split('T')[0] : null
    };
  };

  const fetchSubscriptions = async () => {
    try {
      setLoading(true);
      const dateParams = getDateRangeParams();
      
      const params: Record<string, string | number> = {
        ...(statusFilter !== 'ALL' && { status: statusFilter }),
        ...(dateParams.startDate && { startDate: dateParams.startDate }),
        ...(dateParams.endDate && { endDate: dateParams.endDate })
      };

      const response = await SubscriptionService.getAll(params);
      
      // Process subscriptions data
      let processedSubs: Subscription[] = [];
      if (response && response.data) {
          processedSubs = Array.isArray(response.data) ? response.data as Subscription[] : [response.data as Subscription];
      }
      
      setSubscriptions(processedSubs);
    } catch (error: unknown) {
      console.error('Error fetching subscriptions:', error);
      toast.error('Failed to load subscriptions');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubscriptions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter, dateRange, customStartDate, customEndDate]);

  const handleRefresh = async () => {
    try {
      setRefreshing(true);
      await fetchSubscriptions();
      toast.success('Subscriptions refreshed');
    } catch (error: unknown) {
      console.error('Error refreshing subscriptions:', error);  
      toast.error('Failed to refresh subscriptions');
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <PageHeader
        title="Subscriptions"
        subtitle="View all active and expired subscriptions. Created automatically when payments are processed."
        color="emerald"
        icon={<Calendar size={20} />}
        actions={
          <Button onClick={handleRefresh} disabled={refreshing}>
            <RefreshCw size={16} className={refreshing ? 'animate-spin' : ''} />
            Refresh
          </Button>
        }
      />

      {/* Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
        <StatCard label="Total" value={subscriptions.length} subLabel={periodLabel} color="blue"
          icon={<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>}
        />
        <StatCard label="Active" value={subscriptions.filter(s => s.status === 'ACTIVE').length} subLabel="Currently active" color="green"
          icon={<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
        />
        <StatCard label="Pending" value={subscriptions.filter(s => s.status === 'PENDING_ACTIVATION').length} subLabel="Awaiting activation" color="amber"
          icon={<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
        />
        <StatCard label="Blocked" value={subscriptions.filter(s => s.status === 'ACTIVATION_BLOCKED').length} subLabel="Router fix required" color="red"
          icon={<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" /></svg>}
        />
        <StatCard label="Expired" value={subscriptions.filter(s => s.status === 'EXPIRED').length} subLabel="In selected period" color="red"
          icon={<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" /></svg>}
        />
      </div>

      {/* Table */}
      <SubscriptionTable
        subscriptions={subscriptions}
        loading={loading}
        statusFilter={statusFilter}
        onStatusChange={setStatusFilter}
        dateRange={dateRange}
        onDateRangeChange={setDateRange}
        customStartDate={customStartDate}
        onCustomStartChange={setCustomStartDate}
        customEndDate={customEndDate}
        onCustomEndChange={setCustomEndDate}
        onRefresh={fetchSubscriptions}
      />
    </div>
  );
}
