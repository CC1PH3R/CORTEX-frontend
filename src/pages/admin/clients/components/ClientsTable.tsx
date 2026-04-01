import { useState, useMemo } from 'react';
import { CheckCircle, AlertCircle, Edit2, Wallet, Users } from 'lucide-react';
import { Badge } from '../../../../components/ui/Badge';
import { TableHeaderCell, Pagination } from '../../../../components/ui/Table';
import SkeletonTableRows from '../../../../components/ui/Table/SkeletonTableRows';
import SearchInput from '../../../../components/ui/SearchInput';
import EmptyState from '../../../../components/ui/EmptyState';
import { Button } from '../../../../components/ui/Button';
import GraceStatusBadge from './GraceStatusBadge';
import { formatDate, formatBalance } from '../../../../utils/formatters';
import useSearch from '../../../../hooks/useSearch';
import useSorting from '../../../../hooks/useSorting';
import usePagination from '../../../../hooks/usePagination';
import type { Client, Package } from '../../../../types/models';

function getRouterStatusBadge(status: string) {
  const statusLower = status?.toLowerCase();
  if (statusLower === 'enabled') {
    return <Badge variant="success" size="sm" icon={<CheckCircle size={12} />}>Enabled</Badge>;
  } else if (statusLower === 'disabled') {
    return <Badge variant="danger" size="sm" icon={<AlertCircle size={12} />}>Disabled</Badge>;
  }
  return <Badge variant="default" size="sm" icon={<AlertCircle size={12} />}>Unknown</Badge>;
}

function getPackageDisplayName(pkg: Package | null | undefined) {
  if (!pkg) return 'No Package';
  return pkg.displayName || pkg.profileName || 'Unknown Package';
}

export default function ClientsTable({ clients, loading, loadingEdit, onOpenProfile, onEditClient }: { clients?: Client[]; loading?: boolean; loadingEdit?: boolean; onOpenProfile: (client: Client) => void; onEditClient?: (clientId: number) => void }) {
  const [statusFilter, setStatusFilter] = useState('all');
  const safeClients = useMemo(() => (Array.isArray(clients) ? clients : []), [clients]);

  const { searchTerm, setSearchTerm, clearSearch, filteredData: searchedClients } = useSearch(
    safeClients,
    ['account', 'username', 'phone', 'location']
  );

  const statusFilteredClients = useMemo(() => {
    if (statusFilter === 'all') return searchedClients || [];
    return (searchedClients || []).filter(c => c.routerStatus?.toLowerCase() === statusFilter);
  }, [searchedClients, statusFilter]);

  const { sortedData, sortKey, sortDirection, handleSort, setSort } = useSorting(statusFilteredClients, 'createdAt', 'desc');

  // Controlled sort value for the toolbar dropdown
  const sortValue = `${sortKey}:${sortDirection}`;
  const handleSortChange = (value: string) => {
    const [key, dir] = value.split(':') as [string, 'asc' | 'desc'];
    setSort(key, dir);
    goToPage(1);
  };

  const { currentPage, totalPages, startIndex, endIndex, goToPage, itemsPerPage } =
    usePagination(sortedData?.length || 0, 50);

  const paginatedClients = useMemo(
    () => (sortedData || []).slice(startIndex, endIndex),
    [sortedData, startIndex, endIndex]
  );

  return (
    <div className="bg-white dark:bg-slate-800 rounded-lg border border-gray-200 dark:border-slate-700 overflow-hidden">
      {/* Toolbar */}
      <div className="px-4 py-3 border-b border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-900/50 space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <SearchInput
            value={searchTerm}
            onChange={(e) => { setSearchTerm(e.target.value); goToPage(1); }}
            onClear={() => { clearSearch(); goToPage(1); }}
            placeholder="Search account, username, phone..."
            disabled={loading}
            className="flex-1 min-w-40"
          />
          <select
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); goToPage(1); }}
            className="text-sm text-gray-900 dark:text-slate-100 border border-gray-300 dark:border-slate-600 rounded-lg px-2 py-1.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white dark:bg-slate-800"
          >
            <option value="all">All Statuses</option>
            <option value="enabled">Enabled</option>
            <option value="disabled">Disabled</option>
          </select>
          <select
            value={sortValue}
            onChange={(e) => handleSortChange(e.target.value)}
            className="text-sm text-gray-900 dark:text-slate-100 border border-gray-300 dark:border-slate-600 rounded-lg px-2 py-1.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white dark:bg-slate-800"
          >
            <option value="createdAt:desc">Newest First</option>
            <option value="createdAt:asc">Oldest First</option>
            <option value="account:asc">Account (A→Z)</option>
            <option value="account:desc">Account (Z→A)</option>
          </select>
        </div>
        <p className="text-xs text-gray-500 dark:text-slate-400">
          {loading
            ? 'Loading clients...'
            : `Showing ${Math.min(startIndex + 1, sortedData?.length || 0)}\u2013${Math.min(endIndex, sortedData?.length || 0)} of ${sortedData?.length || 0} clients`
          }
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 dark:bg-slate-900/50 border-b border-gray-200 dark:border-slate-700">
            <tr>
              <TableHeaderCell>Account</TableHeaderCell>
              <TableHeaderCell sortable sortKey="username" currentSort={sortKey} sortDirection={sortDirection} onSort={handleSort}>Username</TableHeaderCell>
              <TableHeaderCell sortable sortKey="phone" currentSort={sortKey} sortDirection={sortDirection} onSort={handleSort}>Phone</TableHeaderCell>
              <TableHeaderCell sortable sortKey="location" currentSort={sortKey} sortDirection={sortDirection} onSort={handleSort}>Location</TableHeaderCell>
              <TableHeaderCell>Package</TableHeaderCell>
              <TableHeaderCell>Sub Start</TableHeaderCell>
              <TableHeaderCell>Sub End</TableHeaderCell>
              <TableHeaderCell sortable sortKey="creditBalance" currentSort={sortKey} sortDirection={sortDirection} onSort={handleSort}>Credit Balance</TableHeaderCell>
              <TableHeaderCell>Grace Status</TableHeaderCell>
              <TableHeaderCell sortable sortKey="routerStatus" currentSort={sortKey} sortDirection={sortDirection} onSort={handleSort}>Router Status</TableHeaderCell>
              <TableHeaderCell>Actions</TableHeaderCell>
            </tr>
          </thead>
          <tbody className="bg-white dark:bg-slate-800 divide-y divide-gray-200 dark:divide-slate-700">
            {loading ? (
              <SkeletonTableRows rowCount={10} columnCount={11} />
            ) : paginatedClients.length === 0 ? (
              <tr>
                <td colSpan={11}>
                  <EmptyState
                    icon={<Users className="w-16 h-16 text-gray-400 dark:text-slate-500" />}
                    title="No clients found"
                    description={
                      searchTerm || statusFilter !== 'all'
                        ? 'No clients match your search criteria.'
                        : 'No clients found. Add a client to get started.'
                    }
                  />
                </td>
              </tr>
            ) : (
              paginatedClients.map((client) => (
                <tr
                  key={client.id}
                  onClick={() => onOpenProfile(client)}
                  className={`transition-colors cursor-pointer ${
                    client.routerStatus?.toLowerCase() === 'enabled' && client.subscription?.some(s => s.status === 'ACTIVE')
                      ? 'bg-green-50 dark:bg-green-900/10 hover:bg-green-100/70 dark:hover:bg-green-900/20'
                      : client.graceUntil && new Date(client.graceUntil) > new Date() && !client.subscription?.some(s => s.status === 'ACTIVE')
                        ? 'bg-amber-50 dark:bg-amber-900/10 hover:bg-amber-100/70 dark:hover:bg-amber-900/20'
                        : 'hover:bg-gray-50 dark:hover:bg-slate-700'
                  }`}
                >
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900 dark:text-slate-100">{client.account}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900 dark:text-slate-100">{client.username || 'N/A'}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900 dark:text-slate-100">{client.phone || 'N/A'}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900 dark:text-slate-100">{client.location || 'N/A'}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900 dark:text-slate-100">
                      {getPackageDisplayName(client.package)}
                    </div>
                    {client.package && client.package.price > 0 && (
                      <div className="text-xs text-gray-500 dark:text-slate-400">
                        KSH {client.package.price.toLocaleString()}
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {client.subscription && client.subscription.length > 0 ? (
                      <div className="text-sm text-gray-900 dark:text-slate-100">
                        {formatDate(client.subscription[0].startDate, 'short')}
                      </div>
                    ) : (
                      <div className="text-sm text-gray-500 dark:text-slate-400">N/A</div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {client.subscription && client.subscription.length > 0 ? (
                      <div className="text-sm text-gray-900 dark:text-slate-100">
                        {formatDate(client.subscription[0].endDate, 'short')}
                      </div>
                    ) : (
                      <div className="text-sm text-gray-500 dark:text-slate-400">N/A</div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <span className={`text-sm font-semibold ${
                        client.creditBalance > 0 ? 'text-green-600' : 'text-gray-500 dark:text-slate-400'
                      }`}>
                        KSH {formatBalance(client.creditBalance)}
                      </span>
                      {client.creditBalance > 0 && (
                        <Wallet size={14} className="text-green-600" />
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <GraceStatusBadge client={client} />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {getRouterStatusBadge(client.routerStatus)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                    <Button
                      variant="ghost"
                      size="sm"
                      disabled={loadingEdit}
                      onClick={() => { onEditClient?.(client.id); }}
                    >
                      <Edit2 size={14} />
                      Edit
                    </Button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={sortedData?.length || 0}
          itemsPerPage={itemsPerPage}
          onPageChange={goToPage}
        />
      )}
    </div>
  );
}
