import { useState, useEffect } from 'react';
import { RefreshCw, Filter, Plus, Edit2, Trash2 } from 'lucide-react';
import PackageService from '../../../services/admin/package.service';
import SyncService from '../../../services/admin/sync.service';
import PackageForm from './components/PackageForm';
import PackageProfileModal from './components/PackageProfileModal';
import SyncPreviewModal from './components/SyncPreviewModal';
import { Button } from '../../../components/ui/Button';
import { Badge } from '../../../components/ui/Badge';
import { TableHeaderCell } from '../../../components/ui/Table';
import SearchInput from '../../../components/ui/SearchInput';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import ConfirmDialog from '../../../components/ui/ConfirmDialog';
import useModal from '../../../hooks/useModal';
import useSorting from '../../../hooks/useSorting';
import useSearch from '../../../hooks/useSearch';
import useToast from '../../../hooks/useToast';

export default function Packages() {
  const [packages, setPackages] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState(null);
  const [selectedPackageId, setSelectedPackageId] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [previewProfiles, setPreviewProfiles] = useState([]);
  const [syncing, setSyncing] = useState(false);
  const [testingProfiles, setTestingProfiles] = useState(false);

  // Hooks
  const toast = useToast();
  const formModal = useModal();
  const profileModal = useModal();
  const syncModal = useModal();
  const confirmModal = useModal();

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

  useEffect(() => {
    fetchPackages();
  }, []);

  const fetchPackages = async () => {
    try {
      setLoading(true);
      const data = await PackageService.getAll();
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

  const handleEditClick = (pkg) => {
    setSelectedPackage(pkg);
    formModal.open();
  };

  const handleViewProfile = (pkg) => {
    setSelectedPackageId(pkg.id);
    profileModal.open();
  };

  const handleFormSuccess = () => {
    fetchPackages();
    formModal.close();
    setSelectedPackage(null);
  };

  const handleDeleteClick = (pkg) => {
    setPendingDelete(pkg);
    confirmModal.open();
  };

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      await PackageService.delete(pendingDelete.id);
      toast.success('Package deleted successfully');
      confirmModal.close();
      setPendingDelete(null);
      fetchPackages();
    } catch (error) {
      const errorMsg = error.response?.data?.details || error.response?.data?.error || 'Failed to delete package';
      toast.error(errorMsg);
    } finally {
      setDeleting(false);
    }
  };

  const handleSyncClick = async () => {
    setTestingProfiles(true);
    const toastId = toast.loading('Checking router for profiles...');
    try {
      const result = await SyncService.testProfiles();
      if (result.success && result.profiles) {
        setPreviewProfiles(result.profiles);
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
          <h1 className="text-2xl font-bold text-gray-900">Packages</h1>
          <p className="text-sm text-gray-600 mt-1">
            Manage internet packages and router profiles
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            onClick={handleSyncClick}
            disabled={testingProfiles}
            className="bg-purple-600 hover:bg-purple-700 focus:ring-purple-500 text-white"
          >
            <RefreshCw size={18} className={testingProfiles ? 'animate-spin' : ''} />
            Sync from Router
          </Button>
          <Button onClick={handleCreateClick}>
            <Plus size={18} />
            Create Package
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <SearchInput
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          onClear={clearSearch}
          placeholder="Search packages..."
          className="flex-1"
        />
        <div className="relative w-full sm:w-48">
          <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white"
          >
            <option value="all">All Status</option>
            <option value="active">Active Only</option>
            <option value="inactive">Inactive Only</option>
          </select>
        </div>
      </div>

      {/* Results count */}
      <div className="text-sm text-gray-600">
        Showing {sortedPackages.length} of {packages.length} packages
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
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
            <tbody className="bg-white divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td colSpan="7" className="px-6 py-12 text-center">
                    <LoadingSpinner text="Loading packages..." />
                  </td>
                </tr>
              ) : sortedPackages.length === 0 ? (
                <tr>
                  <td colSpan="7" className="px-6 py-12 text-center text-gray-500">
                    {searchTerm || statusFilter !== 'all' ? 
                      'No packages found matching your search.' : 
                      'No packages found. Create a package or sync from router to get started.'
                    }
                  </td>
                </tr>
              ) : (
                sortedPackages.map((pkg) => (
                  <tr 
                    key={pkg.id}
                    onClick={() => handleViewProfile(pkg)}
                    className="hover:bg-gray-50 transition-colors cursor-pointer"
                  >
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {pkg.displayName || pkg.profileName}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-600 font-mono">{pkg.profileName}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-semibold text-gray-900">{pkg.speed} Mbps</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-semibold text-gray-900">
                        KSh {pkg.price.toLocaleString()}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-600">{pkg.duration} days</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <span className={`text-sm font-semibold ${
                          (pkg.clientCount || 0) > 0 ? 'text-blue-600' : 'text-gray-400'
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
                    <td className="px-6 py-4 whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => { e.stopPropagation(); handleEditClick(pkg); }}
                        >
                          <Edit2 size={14} />
                          Edit
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => { e.stopPropagation(); handleDeleteClick(pkg); }}
                          disabled={(pkg.clientCount || 0) > 0}
                          title={(pkg.clientCount || 0) > 0 ? 'Cannot delete package with active clients' : 'Delete package'}
                          className="text-red-600 hover:text-red-800 hover:bg-red-50"
                        >
                          <Trash2 size={14} />
                          Delete
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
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
        packageId={selectedPackageId}
        onClose={() => { profileModal.close(); setSelectedPackageId(null); }}
        onUpdate={(pkg) => { setSelectedPackage(pkg); formModal.open(); }}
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

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={confirmModal.isOpen}
        title="Delete Package"
        message={
          <>
            Are you sure you want to delete "{pendingDelete?.displayName || pendingDelete?.profileName}"?
            <br />
            <br />
            This action cannot be undone.
          </>
        }
        confirmLabel="Delete"
        variant="danger"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => { confirmModal.close(); setPendingDelete(null); }}
      />
    </div>
  );
}
