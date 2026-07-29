import { useMemo, useState } from 'react';
import { Edit2, Power, PowerOff, Wifi } from 'lucide-react';
import { Badge, Button, EmptyState, SearchInput } from '@/components/ui';
import { Pagination, SkeletonTableRows, TableHeaderCell } from '@/components/ui/Table';
import usePagination from '@/hooks/usePagination';
import useSearch from '@/hooks/useSearch';
import useSorting from '@/hooks/useSorting';
import { formatCurrency } from '@/utils';
import type { HotspotAdminPackage } from '@/services/admin/hotspot.service';

interface HotspotPackagesTableProps {
  packages: HotspotAdminPackage[];
  loading: boolean;
  actionLoadingId: number | null;
  onEdit: (pkg: HotspotAdminPackage) => void;
  onDisable: (pkg: HotspotAdminPackage) => void;
  onReactivate: (pkg: HotspotAdminPackage) => void;
}

function formatDuration(pkg: HotspotAdminPackage): string {
  const unit = (pkg.durationUnit || 'minutes').toLowerCase();
  const minutes = pkg.duration;
  if (unit.startsWith('hour')) {
    const hours = minutes / 60;
    return hours === 1 ? '1 hour' : `${hours} hours`;
  }
  if (unit.startsWith('day')) {
    const days = minutes / (60 * 24);
    return days === 1 ? '1 day' : `${days} days`;
  }
  return minutes === 1 ? '1 minute' : `${minutes} minutes`;
}

export default function HotspotPackagesTable({
  packages,
  loading,
  actionLoadingId,
  onEdit,
  onDisable,
  onReactivate,
}: HotspotPackagesTableProps): React.JSX.Element {
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');

  const { searchTerm, setSearchTerm, clearSearch, filteredData: searched } = useSearch(
    packages,
    ['name', 'profileName', 'speed', 'description']
  );

  const statusFiltered = (searched || []).filter((pkg) => {
    if (statusFilter === 'active') return pkg.isActive;
    if (statusFilter === 'inactive') return !pkg.isActive;
    return true;
  });

  const { sortedData, sortKey, sortDirection, handleSort } = useSorting(statusFiltered);
  const { currentPage, totalPages, startIndex, endIndex, goToPage, itemsPerPage } =
    usePagination(sortedData?.length || 0, 25);

  const paginated = useMemo(
    () => (sortedData || []).slice(startIndex, endIndex),
    [sortedData, startIndex, endIndex]
  );

  const total = sortedData?.length || 0;

  return (
    <div className="bg-white dark:bg-slate-800 rounded-lg border border-gray-200 dark:border-slate-700 overflow-hidden">
      <div className="px-4 py-3 border-b border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-900/50 space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <SearchInput
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              goToPage(1);
            }}
            onClear={() => {
              clearSearch();
              goToPage(1);
            }}
            placeholder="Search name, profile, speed…"
            disabled={loading}
            debounceMs={0}
            className="flex-1 min-w-40"
          />
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as typeof statusFilter);
              goToPage(1);
            }}
            className="text-sm text-gray-900 dark:text-slate-100 border border-gray-300 dark:border-slate-600 rounded-lg px-2 py-1.5 focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none bg-white dark:bg-slate-800"
          >
            <option value="all">All status</option>
            <option value="active">Active only</option>
            <option value="inactive">Disabled only</option>
          </select>
        </div>
        <p className="text-xs text-gray-500 dark:text-slate-400">
          {loading
            ? 'Loading hotspot packages…'
            : `Showing ${Math.min(startIndex + 1, total)}\u2013${Math.min(endIndex, total)} of ${total} packages`}
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 dark:bg-slate-900/50 border-b border-gray-200 dark:border-slate-700">
            <tr>
              <TableHeaderCell
                sortable
                sortKey="name"
                currentSort={sortKey}
                sortDirection={sortDirection}
                onSort={handleSort}
              >
                Name
              </TableHeaderCell>
              <TableHeaderCell
                sortable
                sortKey="profileName"
                currentSort={sortKey}
                sortDirection={sortDirection}
                onSort={handleSort}
              >
                Profile
              </TableHeaderCell>
              <TableHeaderCell
                sortable
                sortKey="speed"
                currentSort={sortKey}
                sortDirection={sortDirection}
                onSort={handleSort}
              >
                Speed
              </TableHeaderCell>
              <TableHeaderCell
                sortable
                sortKey="duration"
                currentSort={sortKey}
                sortDirection={sortDirection}
                onSort={handleSort}
              >
                Duration
              </TableHeaderCell>
              <TableHeaderCell
                sortable
                sortKey="price"
                currentSort={sortKey}
                sortDirection={sortDirection}
                onSort={handleSort}
              >
                Price
              </TableHeaderCell>
              <TableHeaderCell
                sortable
                sortKey="isActive"
                currentSort={sortKey}
                sortDirection={sortDirection}
                onSort={handleSort}
              >
                Status
              </TableHeaderCell>
              <TableHeaderCell>Actions</TableHeaderCell>
            </tr>
          </thead>
          <tbody className="bg-white dark:bg-slate-800 divide-y divide-gray-200 dark:divide-slate-700">
            {loading ? (
              <SkeletonTableRows rowCount={8} columnCount={7} />
            ) : paginated.length === 0 ? (
              <tr>
                <td colSpan={7}>
                  <EmptyState
                    icon={<Wifi className="w-16 h-16 text-gray-400 dark:text-slate-500" />}
                    title="No hotspot packages found"
                    description={
                      searchTerm || statusFilter !== 'all'
                        ? 'No packages match your search criteria.'
                        : 'Create a hotspot package to sell on the captive portal.'
                    }
                  />
                </td>
              </tr>
            ) : (
              paginated.map((pkg) => {
                const rowBusy = actionLoadingId === pkg.id;
                const anyBusy = actionLoadingId !== null;
                return (
                  <tr
                    key={pkg.id}
                    className="hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors"
                  >
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900 dark:text-slate-100">
                        {pkg.name}
                      </div>
                      {pkg.description ? (
                        <div className="text-xs text-gray-500 dark:text-slate-400 truncate max-w-[220px]">
                          {pkg.description}
                        </div>
                      ) : null}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-600 dark:text-slate-400 font-mono">
                        {pkg.profileName}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-semibold text-gray-900 dark:text-slate-100">
                        {pkg.speed}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-600 dark:text-slate-400">
                        {formatDuration(pkg)}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-semibold text-gray-900 dark:text-slate-100">
                        {formatCurrency(pkg.price, pkg.currency || 'KES')}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <Badge variant={pkg.isActive ? 'success' : 'default'} size="sm">
                        {pkg.isActive ? 'Active' : 'Disabled'}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onEdit(pkg)}
                          disabled={anyBusy}
                        >
                          <Edit2 size={14} />
                          Edit
                        </Button>
                        {pkg.isActive ? (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => onDisable(pkg)}
                            disabled={anyBusy}
                            className="text-amber-700 dark:text-amber-400"
                          >
                            <PowerOff size={14} />
                            Disable
                          </Button>
                        ) : (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => onReactivate(pkg)}
                            disabled={anyBusy}
                            loading={rowBusy}
                            className="text-green-700 dark:text-green-400"
                          >
                            <Power size={14} />
                            Reactivate
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={total}
          itemsPerPage={itemsPerPage}
          onPageChange={goToPage}
        />
      )}
    </div>
  );
}
