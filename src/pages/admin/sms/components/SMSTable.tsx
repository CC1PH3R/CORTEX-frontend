import { useState, useMemo } from 'react';
import { Mail } from 'lucide-react';
import { DataTable, type DataTableColumn } from '@/components/tables';
import { Badge, EmptyState } from '@/components/ui';
import { formatDate } from '@/utils/formatters';
import type { BadgeVariant } from '@/components/ui';

const STATUS_CONFIG = {
  SENT:   { variant: 'success', label: 'Sent' },
  FAILED: { variant: 'danger',  label: 'Failed' },
} as const satisfies Record<string, { variant: BadgeVariant; label: string }>;

export default function SMSTable({ messages = [], loading = false }: { messages?: { id: number; recipient: string; message: string; status: string; createdAt: string }[]; loading?: boolean }) {
  const [statusFilter, setStatusFilter] = useState('all');
  const filtered = useMemo(() => {
    if (statusFilter === 'all') return messages;
    return messages.filter((m) => m.status === statusFilter);
  }, [messages, statusFilter]);

  const columns = useMemo<DataTableColumn<{ id: number; recipient: string; message: string; status: string; createdAt: string }>[]>(() => [
    { key: 'recipient', label: 'Recipient', sortable: true, className: 'whitespace-nowrap font-medium' },
    {
      key: 'message',
      label: 'Message',
      className: 'max-w-md',
      render: (sms) => <p className="line-clamp-2">{sms.message}</p>,
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      className: 'whitespace-nowrap',
      render: (sms) => {
        const cfg = STATUS_CONFIG[sms.status as keyof typeof STATUS_CONFIG] || { variant: 'default' as BadgeVariant, label: sms.status };
        return <Badge variant={cfg.variant}>{cfg.label}</Badge>;
      },
    },
    { key: 'createdAt', label: 'Sent', sortable: true, className: 'whitespace-nowrap text-gray-500 dark:text-slate-400', render: (sms) => formatDate(sms.createdAt) },
  ], []);

  return (
    <DataTable
      columns={columns}
      data={filtered}
      loading={loading}
      searchable
      searchFields={['recipient', 'message']}
      searchPlaceholder="Search recipient or message..."
      pageSize={20}
      initialSort={{ key: 'createdAt', direction: 'desc' }}
      toolbarContent={(
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="text-sm border border-gray-300 dark:border-slate-600 rounded-lg px-2 py-1.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white dark:bg-slate-800"
        >
          <option value="all">All Statuses</option>
          <option value="SENT">Sent</option>
          <option value="FAILED">Failed</option>
        </select>
      )}
      emptyState={(
        <EmptyState
          icon={<Mail className="w-16 h-16 text-gray-400 dark:text-slate-500" />}
          title="No SMS messages found."
          description="Sent SMS messages will appear here."
        />
      )}
      getRowKey={(sms) => sms.id}
    />
  );
}
