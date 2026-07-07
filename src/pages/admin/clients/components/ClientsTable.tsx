import { useMemo, useState } from 'react';
import { Users } from 'lucide-react';
import { DataTable } from '@/components/tables';
import { EmptyState } from '@/components/ui';
import type { Client } from '@/types/models';
import { getClientTableColumns } from './clientTableColumns';

export default function ClientsTable({
  clients,
  loading,
  loadingEdit,
  onOpenProfile,
  onEditClient,
}: {
  clients?: Client[];
  loading?: boolean;
  loadingEdit?: boolean;
  onOpenProfile: (client: Client) => void;
  onEditClient?: (clientId: number) => void;
}) {
  const [statusFilter, setStatusFilter] = useState('all');
  const safeClients = useMemo(() => (Array.isArray(clients) ? clients : []), [clients]);

  const filteredClients = useMemo(() => {
    if (statusFilter === 'all') return safeClients;
    return safeClients.filter((client) => client.routerStatus?.toLowerCase() === statusFilter);
  }, [safeClients, statusFilter]);

  const columns = useMemo(
    () => getClientTableColumns(loadingEdit, onEditClient),
    [loadingEdit, onEditClient]
  );

  return (
    <DataTable
      columns={columns}
      data={filteredClients}
      loading={loading}
      searchable
      searchFields={['account', 'username', 'phone', 'location']}
      searchPlaceholder="Search account, username, phone..."
      pageSize={50}
      initialSort={{ key: 'createdAt', direction: 'desc' }}
      toolbarContent={(
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="text-sm text-gray-900 dark:text-slate-100 border border-gray-300 dark:border-slate-600 rounded-lg px-2 py-1.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white dark:bg-slate-800"
        >
          <option value="all">All Statuses</option>
          <option value="enabled">Enabled</option>
          <option value="disabled">Disabled</option>
        </select>
      )}
      emptyState={({ searchTerm }) => (
        <EmptyState
          icon={<Users className="w-16 h-16 text-gray-400 dark:text-slate-500" />}
          title="No clients found"
          description={
            searchTerm
              ? 'No clients match your search.'
              : statusFilter !== 'all'
                ? 'No clients match your selected status.'
                : 'No clients found. Add a client to get started.'
          }
        />
      )}
      onRowClick={onOpenProfile}
      rowClassName={(client) => {
        const hasActiveSubscription = client.subscription?.some((sub) => sub.status === 'ACTIVE');
        const hasActiveGrace =
          client.graceUntil && new Date(client.graceUntil) > new Date() && !hasActiveSubscription;

        if (client.routerStatus?.toLowerCase() === 'enabled' && hasActiveSubscription) {
          return 'bg-green-50 dark:bg-green-900/10 hover:bg-green-100/70 dark:hover:bg-green-900/20';
        }
        if (hasActiveGrace) {
          return 'bg-amber-50 dark:bg-amber-900/10 hover:bg-amber-100/70 dark:hover:bg-amber-900/20';
        }
        return '';
      }}
      getRowKey={(client) => client.id}
    />
  );
}
