import { useMemo, useState } from 'react';
import { Edit2, Package } from 'lucide-react';
import { Badge, Button, EmptyState, SearchInput } from '@/components/ui';
import { Pagination, SkeletonTableRows, TableHeaderCell } from '@/components/ui/Table';
import usePagination from '@/hooks/usePagination';
import useSearch from '@/hooks/useSearch';
import useSorting from '@/hooks/useSorting';
import { formatCurrency } from '@/utils';
import type { Package as PackageModel } from '@/types/models';

export type PackageRow = PackageModel & {
  clientCount?: number;
  subscriptionCount?: number;
};

interface PackagesTableProps {
  packages: PackageRow[];
  loading: boolean;
  onViewProfile: (pkg: PackageRow) => void;
  onEdit: (pkg: PackageRow) => void;
}

export default function PackagesTable({
  packages,
  loading,
  onViewProfile,
  onEdit,
}: PackagesTableProps) {
  const [statusFilter, setStatusFilter] = useState('all');

  const { searchTerm, setSearchTerm, clearSearch, filteredData: searchedPackages } = useSearch(
    packages,
    ['profileName', 'displayName']
  );

  const statusFilteredPackages = (searchedPackages || []).filter((pkg) => {
    if (statusFilter === 'active') return (pkg.subscriptionCount || 0) > 0;
    if (statusFilter === 'inactive') return (pkg.subscriptionCount || 0) === 0;
    return true;
  });

  const { sortedData: sortedPackages, sortKey, sortDirection, handleSort } = useSorting(statusFilteredPackages);
  const { currentPage, totalPages, startIndex, endIndex, goToPage, itemsPerPage } =
    usePagination(sortedPackages?.length || 0, 25);

  const paginatedPackages = useMemo(
    () => (sortedPackages || []).slice(startIndex, endIndex),
    [sortedPackages, startIndex, endIndex]
  );

  return (
    <div className="bg-white dark:bg-slate-800 rounded-lg border border-gray-200 dark:border-slate-700 overflow-hidden">
      <div className="px-4 py-3 border-b border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-900/50 space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <SearchInput
            value={searchTerm}
            onChange={(e) => { setSearchTerm(e.target.value); goToPage(1); }}
            onClear={() => { clearSearch(); goToPage(1); }}
            placeholder="Search packages..."
            disabled={loading}
            debounceMs={0}
            className="flex-1 min-w-40"
          />
          <select
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); goToPage(1); }}
            className="text-sm text-gray-900 dark:text-slate-100 border border-gray-300 dark:border-slate-600 rounded-lg px-2 py-1.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white dark:bg-slate-800"
          >
            <option value="all">All Status</option>
            <option value="active">Active Only</option>
            <option value="inactive">Inactive Only</option>
          </select>
        </div>
        <p className="text-xs text-gray-500 dark:text-slate-400">
          {loading
            ? 'Loading packages...'
            : `Showing ${Math.min(startIndex + 1, sortedPackages?.length || 0)}\u2013${Math.min(endIndex, sortedPackages?.length || 0)} of ${sortedPackages?.length || 0} packages`
          }
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 dark:bg-slate-900/50 border-b border-gray-200 dark:border-slate-700">
            <tr>
              <TableHeaderCell sortable sortKey="displayName" currentSort={sortKey} sortDirection={sortDirection} onSort={handleSort}>Display Name</TableHeaderCell>
              <TableHeaderCell sortable sortKey="profileName" currentSort={sortKey} sortDirection={sortDirection} onSort={handleSort}>Profile Name</TableHeaderCell>
              <TableHeaderCell sortable sortKey="speed" currentSort={sortKey} sortDirection={sortDirection} onSort={handleSort}>Speed</TableHeaderCell>
              <TableHeaderCell sortable sortKey="price" currentSort={sortKey} sortDirection={sortDirection} onSort={handleSort}>Price</TableHeaderCell>
              <TableHeaderCell sortable sortKey="duration" currentSort={sortKey} sortDirection={sortDirection} onSort={handleSort}>Duration</TableHeaderCell>
              <TableHeaderCell sortable sortKey="clientCount" currentSort={sortKey} sortDirection={sortDirection} onSort={handleSort}>Clients</TableHeaderCell>
              <TableHeaderCell>Actions</TableHeaderCell>
            </tr>
          </thead>
          <tbody className="bg-white dark:bg-slate-800 divide-y divide-gray-200 dark:divide-slate-700">
            {loading ? (
              <SkeletonTableRows rowCount={10} columnCount={7} />
            ) : paginatedPackages.length === 0 ? (
              <tr>
                <td colSpan={7}>
                  <EmptyState
                    icon={<Package className="w-16 h-16 text-gray-400 dark:text-slate-500" />}
                    title="No packages found"
                    description={
                      searchTerm || statusFilter !== 'all'
                        ? 'No packages match your search criteria.'
                        : 'No packages found. Create a package or sync from router to get started.'
                    }
                  />
                </td>
              </tr>
            ) : (
              paginatedPackages.map((pkg) => (
                <tr
                  key={pkg.id}
                  onClick={() => onViewProfile(pkg)}
                  className="hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                >
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900 dark:text-slate-100">
                      {pkg.displayName || pkg.profileName}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-600 dark:text-slate-400 font-mono">{pkg.profileName}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-semibold text-gray-900 dark:text-slate-100">{pkg.speed} Mbps</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-semibold text-gray-900 dark:text-slate-100">
                      {formatCurrency(pkg.price)}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-600 dark:text-slate-400">{pkg.duration} days</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <span className={`text-sm font-semibold ${
                        (pkg.clientCount || 0) > 0 ? 'text-blue-600' : 'text-gray-400 dark:text-slate-500'
                      }`}>
                        {pkg.clientCount || 0}
                      </span>
                      {(pkg.clientCount || 0) > 0 && (
                        <Badge
                          variant={(pkg.subscriptionCount || 0) > 0 ? 'success' : 'default'}
                          size="sm"
                        >
                          {(pkg.subscriptionCount || 0) > 0 ? 'Active' : 'Inactive'}
                        </Badge>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap" onClick={(e: React.MouseEvent) => e.stopPropagation()}>
                    <div className="flex items-center gap-2">
                      <Button variant="ghost" size="sm" onClick={() => onEdit(pkg)}>
                        <Edit2 size={14} />
                        Edit
                      </Button>
                    </div>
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
          totalItems={sortedPackages?.length || 0}
          itemsPerPage={itemsPerPage}
          onPageChange={goToPage}
        />
      )}
    </div>
  );
}
