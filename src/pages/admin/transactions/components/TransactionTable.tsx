import { useState, useMemo, useEffect } from 'react';
import { CheckCircle, Clock, Wallet, AlertCircle, Wrench, History, Info } from 'lucide-react';
import { DataTable, type DataTableColumn } from '@/components/tables';
import { Badge, Button, EmptyState } from '@/components/ui';
import { formatDate, formatCurrency } from '@/utils/formatters';
import type { BadgeVariant } from '@/components/ui';
import type { ReactNode } from 'react';

const ITEMS_PER_PAGE = 50;

const STATUS_CONFIG = {
  COMPLETED:         { variant: 'success', icon: <CheckCircle size={12} />, label: 'Completed' },
  APPLIED_TO_CREDIT: { variant: 'info',    icon: <Wallet size={12} />,      label: 'Applied to Credit' },
  PENDING:           { variant: 'warning', icon: <Clock size={12} />,        label: 'Pending' },
  STUCK:             { variant: 'danger',  icon: <AlertCircle size={12} />,  label: 'Stuck' },
  CLEARED:           { variant: 'secondary', icon: <Info size={12} />,       label: 'Cleared' },
} as const satisfies Record<string, { variant: BadgeVariant; icon: ReactNode; label: string }>;

const _statusConfigTypeGuard: Record<string, { variant: BadgeVariant; icon: ReactNode; label: string }> = STATUS_CONFIG;

export type TransactionRow = {
  id: number;
  createdAt: string;
  mpesaCode: string;
  amount: number;
  billRefNumber: string | null;
  correctedBillRefNumber: string | null;
  phone: string | null;
  name: string;
  status: 'COMPLETED' | 'APPLIED_TO_CREDIT' | 'PENDING' | 'STUCK' | string;
  paymentType?: 'PPPOE_SUBSCRIPTION' | 'HOTSPOT' | string | null;
  corrections?: unknown[];
};

export default function TransactionTable({ transactions = [], onFixPayment, onViewHistory, initialFilter, loading }: { transactions?: TransactionRow[]; onFixPayment?: (payment: TransactionRow) => void; onViewHistory?: (payment: TransactionRow) => void; initialFilter?: string; loading?: boolean }) {
  const [activeTab, setActiveTab] = useState('all');

  useEffect(() => {
    const validTabs = new Set(['all', 'completed', 'pending', 'stuck']);
    if (!initialFilter) { setActiveTab('all'); return; }
    if (validTabs.has(initialFilter)) setActiveTab(initialFilter);
  }, [initialFilter]);

  const isPppoeStuck = (t: TransactionRow) =>
    t.status === 'STUCK' && t.paymentType !== 'HOTSPOT';

  const tabCounts = useMemo(() => ({
    all:       transactions.length,
    completed: transactions.filter((t) => t.status === 'COMPLETED').length,
    applied:   transactions.filter((t) => t.status === 'APPLIED_TO_CREDIT').length,
    pending:   transactions.filter((t) => t.status === 'PENDING').length,
    stuck:     transactions.filter(isPppoeStuck).length,
  }), [transactions]);

  const tabFiltered = useMemo(() => {
    switch (activeTab) {
      case 'completed': return transactions.filter((t) => t.status === 'COMPLETED' || t.status === 'APPLIED_TO_CREDIT');
      case 'pending':   return transactions.filter((t) => t.status === 'PENDING');
      case 'stuck':     return transactions.filter(isPppoeStuck);
      default:          return transactions;
    }
  }, [transactions, activeTab]);

  const tabs = [
    { id: 'all',       label: 'All',       count: tabCounts.all },
    { id: 'completed', label: 'Completed', count: tabCounts.completed + tabCounts.applied },
    { id: 'pending',   label: 'Pending',   count: tabCounts.pending },
    { id: 'stuck',     label: 'Stuck',     count: tabCounts.stuck, alert: true },
  ];

  const columns = useMemo<DataTableColumn<TransactionRow>[]>(() => [
    { key: 'createdAt', label: 'Date', sortable: true, className: 'whitespace-nowrap', render: (txn) => formatDate(txn.createdAt) },
    { key: 'mpesaCode', label: 'M-Pesa Code', className: 'whitespace-nowrap font-mono text-gray-600 dark:text-slate-400' },
    { key: 'amount', label: 'Amount', sortable: true, className: 'whitespace-nowrap font-medium', render: (txn) => formatCurrency(txn.amount) },
    {
      key: 'billRefNumber',
      label: 'Bill Ref',
      className: 'whitespace-nowrap',
      render: (txn) => (
        <div className="space-y-1">
          {txn.correctedBillRefNumber ? (
            <>
              <div className="text-gray-400 dark:text-slate-500 line-through text-xs font-mono">{txn.billRefNumber}</div>
              <div className="text-green-700 font-mono font-medium">{txn.correctedBillRefNumber}</div>
            </>
          ) : (
            <span className="text-gray-900 dark:text-slate-100 font-mono">{txn.billRefNumber || 'N/A'}</span>
          )}
        </div>
      ),
    },
    { key: 'phone', label: 'Phone', className: 'whitespace-nowrap text-gray-600 dark:text-slate-400', render: (txn) => txn.phone || 'N/A' },
    { key: 'name', label: 'Name', className: 'whitespace-nowrap' },
    {
      key: 'paymentType',
      label: 'Type',
      className: 'whitespace-nowrap',
      render: (txn) =>
        txn.paymentType === 'HOTSPOT' ? (
          <Badge variant="info">Hotspot</Badge>
        ) : (
          <Badge variant="default">PPPoE</Badge>
        ),
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      className: 'whitespace-nowrap',
      render: (txn) => {
        const cfg = STATUS_CONFIG[txn.status as keyof typeof STATUS_CONFIG];
        if (!cfg) return <Badge variant="default">{txn.status}</Badge>;
        return <Badge variant={cfg.variant} icon={cfg.icon}>{cfg.label}</Badge>;
      },
    },
    {
      key: 'actions',
      label: 'Actions',
      className: 'whitespace-nowrap',
      render: (txn) => (
        <div className="flex items-center gap-2">
          {txn.status === 'STUCK' && txn.paymentType !== 'HOTSPOT' && (
            <Button size="sm" variant="primary" onClick={() => onFixPayment?.(txn)}>
              <Wrench size={14} />
              Fix
            </Button>
          )}
          {txn.corrections && txn.corrections.length > 0 && (
            <Button size="sm" variant="outline" onClick={() => onViewHistory?.(txn)}>
              <History size={14} />
              History
            </Button>
          )}
        </div>
      ),
    },
  ], [onFixPayment, onViewHistory]);

  return (
    <div className="bg-white dark:bg-slate-800 rounded-lg shadow">
      {/* Tabs */}
      <div className="border-b border-gray-200 dark:border-slate-700">
        <div className="flex gap-6 px-6">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => { setActiveTab(tab.id); }}
              disabled={loading}
              className={`
                py-4 px-2 border-b-2 font-medium text-sm transition-colors
                ${activeTab === tab.id
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-600 dark:text-slate-400 hover:text-gray-900 hover:border-gray-300'
                }
                ${loading ? 'opacity-50 cursor-not-allowed' : ''}
              `}
            >
              <span>{tab.label}</span>
              {tab.count > 0 && (
                <span className={`
                  ml-2 px-2 py-0.5 rounded-full text-xs
                  ${activeTab === tab.id
                    ? tab.alert ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'
                    : 'bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-slate-400'
                  }
                `}>
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      <DataTable
        columns={columns}
        data={tabFiltered}
        loading={Boolean(loading)}
        searchable
        searchFields={['mpesaCode', 'phone', 'billRefNumber', 'correctedBillRefNumber', 'name', 'status', 'paymentType']}
        searchPlaceholder="Search by M-Pesa code, phone, bill ref, name, status or type..."
        pageSize={ITEMS_PER_PAGE}
        initialSort={{ key: 'createdAt', direction: 'desc' }}
        emptyState={(
          <EmptyState
            title="No transactions found"
            description={`No ${activeTab} transactions available.`}
          />
        )}
        getRowKey={(txn) => txn.id}
      />
    </div>
  );
}
