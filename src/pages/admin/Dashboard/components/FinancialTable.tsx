import { DataTable, type DataTableColumn } from '@/components/tables';
import { EmptyState } from '@/components/ui';
import { formatDate, formatCurrency } from '@/utils/formatters';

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

  const columns: DataTableColumn<{ date: string; totalPayments: number; revenue: number }>[] = [
    {
      key: 'date',
      label: 'Date',
      sortable: true,
      className: 'whitespace-nowrap font-medium',
      render: (item) => formatDate(item.date, 'short'),
    },
    {
      key: 'totalPayments',
      label: 'Payments',
      sortable: true,
      className: 'whitespace-nowrap',
      render: (item) => item.totalPayments || 0,
    },
    {
      key: 'revenue',
      label: 'Revenue',
      sortable: true,
      align: 'right',
      className: 'whitespace-nowrap font-semibold',
      render: (item) => formatCurrency(item.revenue || 0),
    },
  ];

  return (
    <div className="rounded-lg border border-gray-200 dark:border-slate-700 overflow-hidden">
      <DataTable
        columns={columns}
        data={sorted}
        searchable={false}
        pageSize={Math.max(sorted.length, 1)}
        initialSort={{ key: 'date', direction: 'desc' }}
        getRowKey={(row, index) => row.date || index}
        wrapperClassName="border-0 rounded-none"
      />
      <div className="bg-gray-50 dark:bg-slate-900/50 border-t-2 border-gray-200 dark:border-slate-700 px-4 py-3 grid grid-cols-3 gap-2 text-sm">
        <div className="font-semibold text-gray-700 dark:text-slate-300">
          Total ({sorted.length} day{sorted.length !== 1 ? 's' : ''})
        </div>
        <div>
          <span className="font-semibold text-green-800">{totalCompleted}</span>
        </div>
        <div className="text-right">
          <span className="font-bold text-gray-900 dark:text-slate-100">{formatCurrency(totalRevenue)}</span>
        </div>
      </div>
    </div>
  );
};

export default FinancialTable;
