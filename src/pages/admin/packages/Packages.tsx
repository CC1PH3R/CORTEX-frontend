import { useState, useEffect, useMemo } from 'react';
import { RefreshCw, Plus, Edit2, Package } from 'lucide-react';
import PackageService from '../../../services/admin/package.service';
import SyncService from '../../../services/admin/sync.service';
import PackageForm from './components/PackageForm';
import PackageProfileModal from './components/PackageProfileModal';
import SyncPreviewModal from './components/SyncPreviewModal';
import { Button } from '../../../components/ui/Button';
import { Badge } from '../../../components/ui/Badge';
import { TableHeaderCell, Pagination } from '../../../components/ui/Table';
import SkeletonTableRows from '../../../components/ui/Table/SkeletonTableRows';
import SearchInput from '../../../components/ui/SearchInput';
import EmptyState from '../../../components/ui/EmptyState';
import { StatCard } from '../../../components/ui/Card';
import useModal from '../../../hooks/useModal';
import useSorting from '../../../hooks/useSorting';
import usePagination from '../../../hooks/usePagination';
import useSearch from '../../../hooks/useSearch';
import useToast from '../../../hooks/useToast';
import type { Client, Package as PackageModel } from '../../../types/models';

type PackageRow = PackageModel & {
  clientCount?: number;
  subscriptionCount?: number;
};

type RouterProfile = {
  name: string;
  localAddress?: string;
  remoteAddress?: string;
  rateLimit?: string;
  'dns-server'?: string;
};

export default function Packages() {
  const [packages, setPackages] = useState<PackageRow[]>([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [selectedPackage, setSelectedPackage] = useState<PackageRow | null>(null);
  const [selectedPackageId, setSelectedPackageId] = useState<number | null>(null);
  const [previewProfiles, setPreviewProfiles] = useState<RouterProfile[]>([]);
  const [syncing, setSyncing] = useState(false);
  const [testingProfiles, setTestingProfiles] = useState(false);

  // Hooks
  const toast = useToast();
  const formModal = useModal();
  const profileModal = useModal();
  const syncModal = useModal();

  // Search & sort
  const { searchTerm, setSearchTerm, clearSearch, filteredData: searchedPackages } = useSearch(
    packages,
    ['profileName', 'displayName']
  );
  const statusFilteredPackages = (searchedPackages || []).filter(pkg => {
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

  // Stats
  const activePackages = packages.filter(p => (p.subscriptionCount || 0) > 0).length;
  const totalClients = packages.reduce((sum: number, p) => sum + (p.clientCount || 0), 0);

  useEffect(() => {
    fetchPackages();
  }, []);

  const fetchPackages = async () => {
    try {
      setLoading(true);
      const data = await PackageService.getAll() as PackageRow[];
      setPackages(data);
    } catch (err) {
      console.error('Package fetch error:', err);
      toast.error('Failed to load packages');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateClick = () => {
    setSelectedPackage(null);
    formModal.open();
  };

  const handleEditClick = (pkg: PackageRow) => {
    setSelectedPackage(pkg);
    formModal.open();
  };

  const handleViewProfile = (pkg: PackageRow) => {
    setSelectedPackageId(pkg.id);
    profileModal.open();
  };

  const handleFormSuccess = () => {
    fetchPackages();
    formModal.close();
    setSelectedPackage(null);
  };

  const handleSyncClick = async () => {
    setTestingProfiles(true);
    const toastId = toast.loading('Checking router for profiles...');
    try {
      const result = await SyncService.testProfiles();
      if (result.success && result.profiles) {
        setPreviewProfiles(result.profiles as RouterProfile[]);
        syncModal.open();
        toast.success(`Found ${result.profiles.length} profile(s)`, { id: toastId });
      } else {
        toast.error('No profiles found on router', { id: toastId });
      }
    } catch (err) {
      console.error('[Sync] Profile test failed:', err);
      toast.error('Failed to connect to router', { id: toastId });
    } finally {
      setTestingProfiles(false);
    }
  };

  const handleConfirmSync = async () => {
    setSyncing(true);
    const toastId = toast.loading('Syncing profiles from router...');
    try {
      const result = await SyncService.syncProfiles();
      if (result.success) {
        toast.success(`Successfully imported ${result.count} package(s)`, { id: toastId });
        syncModal.close();
        setPreviewProfiles([]);
        await fetchPackages();
      }
    } catch (err) {
      console.error('[Sync] Sync failed:', err);
      toast.error('Failed to sync profiles', { id: toastId });
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-slate-100">Packages</h1>
          <p className="text-sm text-gray-600 dark:text-slate-400 mt-1">
            Manage internet packages and router profiles
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            onClick={handleSyncClick}
            disabled={testingProfiles}
          >
            <RefreshCw size={18} className={testingProfiles ? 'animate-spin' : ''} />
            Sync from Router
          </Button>
          <Button variant="success" onClick={handleCreateClick}>
            <Plus size={18} />
            Create Package
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        <StatCard
          label="Total Packages"
          value={packages.length}
          subLabel="All packages"
          color="blue"
          icon={<Package className="w-4 h-4" />}
        />
        <StatCard
          label="In Use"
          value={activePackages}
          subLabel="With active subscriptions"
          color="green"
          icon={<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
        />
        <StatCard
          label="Not In Use"
          value={packages.length - activePackages}
          subLabel="No active subscriptions"
          color="gray"
          icon={<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" /></svg>}
        />
        <StatCard
          label="Total Clients"
          value={totalClients}
          subLabel="Across all packages"
          color="amber"
          icon={<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" /></svg>}
        />
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-slate-800 rounded-lg border border-gray-200 dark:border-slate-700 overflow-hidden">
        {/* Toolbar */}
        <div className="px-4 py-3 border-b border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-900/50 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <SearchInput
              value={searchTerm}
              onChange={(e) => { setSearchTerm(e.target.value); goToPage(1); }}
              onClear={() => { clearSearch(); goToPage(1); }}
              placeholder="Search packages..."
              disabled={loading}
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
                    onClick={() => handleViewProfile(pkg)}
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
                        KSh {pkg.price.toLocaleString()}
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
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => { handleEditClick(pkg); }}
                        >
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

      {/* Package Form Modal */}
      <PackageForm
        isOpen={formModal.isOpen}
        pkg={selectedPackage}
        onClose={() => { formModal.close(); setSelectedPackage(null); }}
        onSuccess={handleFormSuccess}
      />

      {/* Package Profile Modal */}
      <PackageProfileModal
        isOpen={profileModal.isOpen && !!selectedPackageId}
        packageId={selectedPackageId ?? undefined}
        onClose={() => { profileModal.close(); setSelectedPackageId(null); }}
        onDelete={fetchPackages}
      />

      {/* Sync Preview Modal */}
      <SyncPreviewModal
        isOpen={syncModal.isOpen}
        profiles={previewProfiles}
        onClose={() => { syncModal.close(); setPreviewProfiles([]); }}
        onConfirm={handleConfirmSync}
        loading={syncing}
      />
    </div>
  );
}
