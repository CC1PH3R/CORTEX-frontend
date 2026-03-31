import EmptyState from '../../../../components/ui/EmptyState';
import { formatDate, formatCurrency } from '../../../../utils/formatters';
const FinancialTable = ({ data }: { data?: { date: string; totalPayments: number; revenue: number }[] }) => {
  if (!data || data.length === 0) {
    return (
      <EmptyState
        title="No financial data"
        description="Financial records will appear here once payments are processed."
      />
    );
  }

  const sorted = [...data].sort((a: { date: string }, b: { date: string }) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const totalCompleted = sorted.reduce((s: number, d: { totalPayments: number }) => s + (d.totalPayments || 0), 0);
  const totalRevenue   = sorted.reduce((s: number, d: { revenue: number }) => s + (d.revenue   || 0), 0);

  return (
    <div className="overflow-auto max-h-[320px] rounded-lg border border-gray-200 dark:border-slate-700">
      <table className="min-w-full divide-y divide-gray-200 dark:divide-slate-700 text-sm">
        <thead className="bg-gray-50 dark:bg-slate-900/50 sticky top-0 z-10 shadow-sm">
          <tr>
            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider">Date</th>
            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider">Payments</th>
            <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider">Revenue</th>
          </tr>
        </thead>
        <tbody className="bg-white dark:bg-slate-800 divide-y divide-gray-100 dark:divide-slate-700">
          {sorted.map((item, i) => (
            <tr key={item.date || i} className="hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors">
              <td className="px-4 py-3 whitespace-nowrap">
                <div className="font-medium text-gray-900 dark:text-slate-100">{formatDate(item.date, 'short')}</div>
              </td>
              <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700 dark:text-slate-300">
                {item.totalPayments || 0}
              </td>
              <td className="px-4 py-3 whitespace-nowrap text-right font-semibold text-gray-900 dark:text-slate-100">
                {formatCurrency(item.revenue || 0)}
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot className="bg-gray-50 dark:bg-slate-900/50 sticky bottom-0 z-10 border-t-2 border-gray-200 dark:border-slate-700">
          <tr>
            <td className="px-4 py-3 text-sm font-semibold text-gray-700 dark:text-slate-300">
              Total ({sorted.length} day{sorted.length !== 1 ? 's' : ''})
            </td>
            <td className="px-4 py-3">
              <span className="text-sm font-semibold text-green-800">{totalCompleted}</span>
            </td>
            <td className="px-4 py-3 text-right">
              <span className="text-sm font-bold text-gray-900 dark:text-slate-100">{formatCurrency(totalRevenue)}</span>
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
};

export default FinancialTable;
