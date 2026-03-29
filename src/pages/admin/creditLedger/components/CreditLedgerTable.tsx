import { TrendingUp, TrendingDown, Info } from 'lucide-react';
import { Badge } from '../../../../components/ui/Badge';
import EmptyState from '../../../../components/ui/EmptyState';
import { formatDate } from '../../../../utils/formatters';
import type { CreditLedger } from '../../../../types/models';
import type { BadgeVariant } from '../../../../components/ui/Badge/Badge';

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
        icon={<Info className="w-16 h-16 text-gray-400" />}
        title="No transaction history"
        description="Credit balance changes will appear here."
      />
    );
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200">
      <div className="px-5 py-3 border-b border-gray-200">
        <h3 className="text-base font-semibold text-gray-900">Transaction History</h3>
        <p className="text-xs text-gray-500 mt-0.5">Recent credit balance changes</p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
              <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
              <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Description</th>
              <th className="px-5 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
              <th className="px-5 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Before</th>
              <th className="px-5 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">After</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {transactions.map((tx: CreditLedger) => {
              const cfg = TX_CONFIG[tx.type as keyof typeof TX_CONFIG] || { variant: 'default' as BadgeVariant, label: tx.type };
              return (
                <tr key={tx.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-5 py-3 whitespace-nowrap text-xs text-gray-600">
                    {formatDate(tx.createdAt)}
                  </td>
                  <td className="px-5 py-3 whitespace-nowrap">
                    <Badge variant={cfg.variant}>{cfg.label}</Badge>
                  </td>
                  <td className="px-5 py-3 text-sm text-gray-600">
                    {tx.description || <span className="text-gray-400 italic">No description</span>}
                  </td>
                  <td className="px-5 py-3 whitespace-nowrap text-right">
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
                  </td>
                  <td className="px-5 py-3 whitespace-nowrap text-right text-sm text-gray-500">
                    {tx.balanceBefore.toFixed(2)}
                  </td>
                  <td className="px-5 py-3 whitespace-nowrap text-right text-sm font-medium text-gray-900">
                    {tx.balanceAfter.toFixed(2)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
