import { useState, useEffect } from 'react';
import { RefreshCw, Search, Filter, Plus, Edit2, Trash2, Eye } from 'lucide-react';
import toast from 'react-hot-toast';
import PackageService from '../../../services/admin/package.service';
import SyncService from '../../../services/admin/sync.service';
import PackageForm from './components/PackageForm';
import PackageProfileModal from './components/PackageProfileModal';
import SyncPreviewModal from './components/SyncPreviewModal';

export default function Packages() {
  const [packages, setPackages] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(false);
  
  // Modals
  const [showFormModal, setShowFormModal] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState(null);
  const [selectedPackageId, setSelectedPackageId] = useState(null);
  
  // Sync
  const [syncPreviewOpen, setSyncPreviewOpen] = useState(false);
  const [previewProfiles, setPreviewProfiles] = useState([]);
  const [syncing, setSyncing] = useState(false);
  const [testingProfiles, setTestingProfiles] = useState(false);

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

  const filteredPackages = packages.filter(pkg => {
    const matchesSearch = 
      pkg.profileName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      pkg.displayName?.toLowerCase().includes(searchTerm.toLowerCase());
    
    let matchesStatus = true;
    if (statusFilter === 'active') {
      matchesStatus = (pkg.subscriptionCount || 0) > 0;
    } else if (statusFilter === 'inactive') {
      matchesStatus = (pkg.subscriptionCount || 0) === 0;
    }
    
    return matchesSearch && matchesStatus;
  });

  const handleCreateClick = () => {
    setSelectedPackage(null);
    setShowFormModal(true);
  };

  const handleEditClick = (pkg) => {
    setSelectedPackage(pkg);
    setShowFormModal(true);
  };

  const handleViewProfile = (pkg) => {
    setSelectedPackageId(pkg.id);
    setShowProfileModal(true);
  };

  const handleFormSuccess = () => {
    fetchPackages();
    setShowFormModal(false);
    setSelectedPackage(null);
  };

  const handleDelete = async (pkg) => {
    if (!window.confirm(
      `Are you sure you want to delete "${pkg.displayName || pkg.profileName}"?\n\n` +
      `This action cannot be undone.`
    )) {
      return;
    }

    try {
      await PackageService.delete(pkg.id);
      toast.success('Package deleted successfully');
      fetchPackages();
    } catch (error) {
      const errorMsg = error.response?.data?.details || error.response?.data?.error || 'Failed to delete package';
      toast.error(errorMsg);
    }
  };

  const handleSyncClick = async () => {
    setTestingProfiles(true);
    const toastId = toast.loading('Checking router for profiles...');
    
    try {
      const result = await SyncService.testProfiles();
      
      if (result.success && result.profiles) {
        setPreviewProfiles(result.profiles);
        setSyncPreviewOpen(true);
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
          <button
            onClick={handleSyncClick}
            disabled={testingProfiles}
            className="inline-flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50"
          >
            <RefreshCw size={18} className={testingProfiles ? 'animate-spin' : ''} />
            Sync from Router
          </button>
          <button
            onClick={handleCreateClick}
            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus size={18} />
            Create Package
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="text"
            placeholder="Search packages..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
          />
        </div>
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
        Showing {filteredPackages.length} of {packages.length} packages
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Display Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Profile Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Speed
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Price
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Duration
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Clients
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td colSpan="7" className="px-6 py-12 text-center text-gray-500">
                    <div className="flex items-center justify-center gap-2">
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600"></div>
                      Loading packages...
                    </div>
                  </td>
                </tr>
              ) : filteredPackages.length === 0 ? (
                <tr>
                  <td colSpan="7" className="px-6 py-12 text-center text-gray-500">
                    {searchTerm || statusFilter !== 'all' ? 
                      'No packages found matching your search.' : 
                      'No packages found. Create a package or sync from router to get started.'
                    }
                  </td>
                </tr>
              ) : (
                filteredPackages.map((pkg) => (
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
                          <span className={`px-2 py-1 text-xs rounded-full ${
                            (pkg.subscriptionCount || 0) > 0
                              ? 'bg-green-100 text-green-700'
                              : 'bg-gray-100 text-gray-600'
                          }`}>
                            {(pkg.subscriptionCount || 0) > 0 ? 'Active' : 'Inactive'}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center gap-4">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleViewProfile(pkg);
                          }}
                          className="inline-flex items-center gap-1 text-sm text-gray-600 hover:text-gray-800 font-medium"
                        >
                          <Eye size={14} />
                          View
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleEditClick(pkg);
                          }}
                          className="inline-flex items-center gap-1 text-sm text-blue-600 hover:text-blue-800 font-medium"
                        >
                          <Edit2 size={14} />
                          Edit
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDelete(pkg);
                          }}
                          disabled={(pkg.clientCount || 0) > 0}
                          className="inline-flex items-center gap-1 text-sm text-red-600 hover:text-red-800 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                          title={(pkg.clientCount || 0) > 0 ? 'Cannot delete package with clients' : 'Delete package'}
                        >
                          <Trash2 size={14} />
                          Delete
                        </button>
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
      {showFormModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div 
            className="absolute inset-0 bg-gray-900/20 backdrop-blur-sm"
            onClick={() => setShowFormModal(false)}
          />
          <div className="relative">
            <PackageForm
              pkg={selectedPackage}
              onClose={() => setShowFormModal(false)}
              onSuccess={handleFormSuccess}
            />
          </div>
        </div>
      )}

      {/* Package Profile Modal */}
      {showProfileModal && selectedPackageId && (
        <PackageProfileModal
          packageId={selectedPackageId}
          onClose={() => {
            setShowProfileModal(false);
            setSelectedPackageId(null);
          }}
          onUpdate={(pkg) => {
            setSelectedPackage(pkg);
            setShowFormModal(true);
          }}
          onDelete={() => {
            fetchPackages();
          }}
        />
      )}

      {/* Sync Preview Modal */}
      {syncPreviewOpen && (
        <SyncPreviewModal
          profiles={previewProfiles}
          onClose={() => {
            setSyncPreviewOpen(false);
            setPreviewProfiles([]);
          }}
          onConfirm={handleConfirmSync}
          loading={syncing}
        />
      )}
    </div>
  );
}