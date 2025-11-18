import { useState, useEffect } from 'react';
import { RefreshCw, Loader2, Search, Filter, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import PackageService from '../../services/package.service';
import SyncService from '../../services/sync.service';
import PackageCard from './components/PackageCard';
import PackageForm from './components/PackageForm';
import SyncPreviewModal from './components/SyncPreviewModal';

export default function Packages() {
  const [packages, setPackages] = useState([]);
  const [filteredPackages, setFilteredPackages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterActive, setFilterActive] = useState('all');
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState(null);
  const [syncPreviewOpen, setSyncPreviewOpen] = useState(false);
  const [previewProfiles, setPreviewProfiles] = useState([]);
  const [syncing, setSyncing] = useState(false);
  const [testingProfiles, setTestingProfiles] = useState(false);

  useEffect(() => {
    fetchPackages();
  }, []);

  useEffect(() => {
    filterPackagesList();
  }, [searchTerm, filterActive, packages]);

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

  const filterPackagesList = () => {
    let filtered = [...packages];

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(pkg =>
        (pkg.name?.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (pkg.profileName?.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (pkg.displayName?.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    // Filter by active status (based on subscription count)
    if (filterActive !== 'all') {
      filtered = filtered.filter(pkg => {
        const isActive = (pkg.subscriptionCount || 0) > 0;
        return filterActive === 'active' ? isActive : !isActive;
      });
    }

    setFilteredPackages(filtered);
  };

  const handleCreateClick = () => {
    setSelectedPackage(null); // null indicates create mode
    setOpenDialog(true);
  };

  const handleEditClick = (pkg) => {
    if (!pkg?.id) {
      console.error('Invalid package data for editing:', pkg);
      return;
    }
    setSelectedPackage(pkg);
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setSelectedPackage(null);
  };

  const handleSuccess = () => {
    fetchPackages();
    setSelectedPackage(null);
    setOpenDialog(false);
    toast.success(selectedPackage ? 'Package updated successfully' : 'Package created successfully');
  };

  const handleSyncClick = async () => {
    setTestingProfiles(true);
    
    const toastId = toast.loading('Checking router for profiles...');
    
    try {
      console.log('[Sync] Testing profiles from router...');
      const result = await SyncService.testProfiles();
      
      if (result.success && result.profiles) {
        setPreviewProfiles(result.profiles);
        setSyncPreviewOpen(true);
        console.log(`[Sync] Found ${result.profiles.length} profiles`);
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
      console.log('[Sync] Syncing profiles...');
      const result = await SyncService.syncProfiles();
      
      if (result.success) {
        console.log(`[Sync] Successfully synced ${result.count} profiles`);
        toast.success(`Successfully imported ${result.count} package(s)`, { id: toastId });
        setSyncPreviewOpen(false);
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

  const handleCloseSyncPreview = () => {
    setSyncPreviewOpen(false);
    setPreviewProfiles([]);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6 lg:p-8">
      <div className="max-w-9xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Packages</h1>
            <p className="text-gray-600 mt-1">
              Manage your internet packages and router profiles
            </p>
          </div>
          
          {/* Action Buttons */}
          <div className="flex flex-wrap gap-3">
            <button
              onClick={handleCreateClick}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-lg hover:bg-green-700 active:bg-green-800 transition-colors"
            >
              <Plus className="w-5 h-5" />
              Create Package
            </button>
            
            <button
              onClick={handleSyncClick}
              disabled={testingProfiles}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 active:bg-blue-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <RefreshCw className={`w-5 h-5 ${testingProfiles ? 'animate-spin' : ''}`} />
              {testingProfiles ? 'Checking Router...' : 'Sync from Router'}
            </button>
          </div>
        </div>

        {/* Filters and Search */}
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="flex flex-col md:flex-row gap-4">
            {/* Search */}
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search packages by name or profile..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              />
            </div>

            {/* Status Filter */}
            <div className="flex items-center gap-2">
              <Filter className="text-gray-400 w-5 h-5" />
              <select
                value={filterActive}
                onChange={(e) => setFilterActive(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none bg-white"
              >
                <option value="all">All Status</option>
                <option value="active">Active Only</option>
                <option value="inactive">Inactive Only</option>
              </select>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 mt-4 pt-4 border-t border-gray-100">
            <div className="text-center">
              <p className="text-2xl font-bold text-gray-900">{packages.length}</p>
              <p className="text-xs text-gray-600">Total Packages</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-green-600">
                {packages.filter(p => p.isActive).length}
              </p>
              <p className="text-xs text-gray-600">Active</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-gray-600">
                {packages.filter(p => !p.isActive).length}
              </p>
              <p className="text-xs text-gray-600">Inactive</p>
            </div>
          </div>
        </div>

        {/* Loading State */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-12">
            <Loader2 className="w-12 h-12 text-blue-600 animate-spin" />
            <p className="text-gray-600 mt-4">Loading packages...</p>
          </div>
        ) : filteredPackages.length === 0 ? (
          /* Empty State */
          <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
            <div className="max-w-sm mx-auto">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <RefreshCw className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                {searchTerm || filterActive !== 'all' 
                  ? 'No packages found' 
                  : 'No packages yet'}
              </h3>
              <p className="text-gray-600 mb-4">
                {searchTerm || filterActive !== 'all'
                  ? 'Try adjusting your search or filter criteria'
                  : 'Create a package manually or sync from your router to get started'}
              </p>
              {!searchTerm && filterActive === 'all' && (
                <div className="flex justify-center gap-3">
                  <button
                    onClick={handleCreateClick}
                    className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-lg hover:bg-green-700 active:bg-green-800 transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                    Create Package
                  </button>
                  <button
                    onClick={handleSyncClick}
                    disabled={testingProfiles}
                    className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 active:bg-blue-800 transition-colors disabled:opacity-50"
                  >
                    <RefreshCw className={`w-4 h-4 ${testingProfiles ? 'animate-spin' : ''}`} />
                    Sync from Router
                  </button>
                </div>
              )}
            </div>
          </div>
        ) : (
          /* Package Grid */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPackages.map(pkg => (
              <PackageCard
                key={pkg.id}
                pkg={pkg}
                onEdit={() => handleEditClick(pkg)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Create/Edit Package Dialog */}
      {openDialog && (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="w-full max-w-2xl">
            <PackageForm
              key={selectedPackage?.id || 'create'}
              pkg={selectedPackage}
              onClose={handleCloseDialog}
              onSuccess={handleSuccess}
            />
          </div>
        </div>
      )}

      {/* Sync Preview Modal */}
      {syncPreviewOpen && (
        <SyncPreviewModal
          profiles={previewProfiles}
          onClose={handleCloseSyncPreview}
          onConfirm={handleConfirmSync}
          loading={syncing}
        />
      )}
    </div>
  );
}