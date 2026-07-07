import { TrendingUp, TrendingDown, Info } from 'lucide-react';
import { DataTable, type DataTableColumn } from '@/components/tables';
import { Badge, EmptyState } from '@/components/ui';
import { formatDate } from '@/utils/formatters';
import type { BadgeVariant } from '@/components/ui';
import type { CreditLedger } from '@/types/models';

const TX_CONFIG = {
  PAYMENT_APPLIED:      { variant: 'success', label: 'Payment Applied' },
  SUBSCRIPTION_CREATED: { variant: 'info',    label: 'Subscription Created' },
  MANUAL_ADJUSTMENT:    { variant: 'purple',  label: 'Manual Adjustment' },
  REFUND:               { variant: 'warning', label: 'Refund' },
} as const satisfies Record<string, { variant: BadgeVariant; label: string }>;

export default function CreditLedgerTable({ transactions }: { transactions?: CreditLedger[] }) {
  if (!transactions || transactions.length === 0) {
    return (
      <EmptyState
        icon={<Info className="w-16 h-16 text-gray-400 dark:text-slate-500" />}
        title="No transaction history"
        description="Credit balance changes will appear here."
      />
    );
  }

  const columns: DataTableColumn<CreditLedger>[] = [
    {
      key: 'createdAt',
      label: 'Date',
      sortable: true,
      className: 'whitespace-nowrap text-xs text-gray-600 dark:text-slate-400',
      render: (tx) => formatDate(tx.createdAt),
    },
    {
      key: 'type',
      label: 'Type',
      sortable: true,
      className: 'whitespace-nowrap',
      render: (tx) => {
        const cfg = TX_CONFIG[tx.type as keyof typeof TX_CONFIG] || { variant: 'default' as BadgeVariant, label: tx.type };
        return <Badge variant={cfg.variant}>{cfg.label}</Badge>;
      },
    },
    {
      key: 'description',
      label: 'Description',
      render: (tx) => tx.description || <span className="text-gray-400 dark:text-slate-500 italic">No description</span>,
    },
    {
      key: 'amount',
      label: 'Amount',
      sortable: true,
      align: 'right',
      className: 'whitespace-nowrap',
      render: (tx) => (
        <div className="flex items-center justify-end gap-1">
          {tx.amount > 0 ? (
            <>
              <TrendingUp size={14} className="text-green-600" />
              <span className="text-sm font-semibold text-green-600">+{tx.amount.toFixed(2)}</span>
            </>
          ) : (
            <>
              <TrendingDown size={14} className="text-red-600" />
              <span className="text-sm font-semibold text-red-600">{tx.amount.toFixed(2)}</span>
            </>
          )}
        </div>
      ),
    },
    {
      key: 'balanceBefore',
      label: 'Before',
      sortable: true,
      align: 'right',
      className: 'whitespace-nowrap text-sm text-gray-500 dark:text-slate-400',
      render: (tx) => tx.balanceBefore.toFixed(2),
    },
    {
      key: 'balanceAfter',
      label: 'After',
      sortable: true,
      align: 'right',
      className: 'whitespace-nowrap text-sm font-medium text-gray-900 dark:text-slate-100',
      render: (tx) => tx.balanceAfter.toFixed(2),
    },
  ];

  return (
    <div className="bg-white dark:bg-slate-800 rounded-lg border border-gray-200 dark:border-slate-700">
      <div className="px-5 py-3 border-b border-gray-200 dark:border-slate-700">
        <h3 className="text-base font-semibold text-gray-900 dark:text-slate-100">Transaction History</h3>
        <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">Recent credit balance changes</p>
      </div>
      <DataTable
        columns={columns}
        data={transactions}
        searchable
        searchFields={['type', 'description']}
        searchPlaceholder="Search type or description..."
        initialSort={{ key: 'createdAt', direction: 'desc' }}
        pageSize={10}
        getRowKey={(tx) => tx.id}
        wrapperClassName="border-0 rounded-none"
      />
    </div>
  );
}
