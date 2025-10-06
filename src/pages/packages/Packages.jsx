import { useState, useEffect } from 'react';
import { Plus, AlertCircle, Loader2, Search, Filter } from 'lucide-react';
import PackageService from '../../services/package.service';
import PackageCard from './components/PackageCard';
import PackageForm from './components/PackageForm';

export default function Packages() {
  const [packages, setPackages] = useState([]);
  const [filteredPackages, setFilteredPackages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterActive, setFilterActive] = useState('all');
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState(null);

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
      setError('');
    } catch (err) {
      console.error('Package fetch error:', err);
      setError('Failed to load packages. Please try again.');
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
        (pkg.profileName?.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    // Filter by active status
    if (filterActive !== 'all') {
      filtered = filtered.filter(pkg =>
        filterActive === 'active' ? pkg.isActive : !pkg.isActive
      );
    }

    setFilteredPackages(filtered);
  };

  const handleDelete = async (id) => {
    if (!id) {
      console.error('Delete failed: No ID provided');
      return;
    }

    if (window.confirm('Are you sure you want to delete this package?')) {
      try {
        await PackageService.delete(id);
        console.log('Package deleted successfully');
        await fetchPackages();
      } catch (err) {
        console.error('Delete error:', err);
        setError('Failed to delete package. Please try again.');
      }
    }
  };

  const handleEditClick = (pkg) => {
    if (!pkg?.id) {
      console.error('Invalid package data for editing:', pkg);
      return;
    }
    setSelectedPackage(pkg);
    setOpenDialog(true);
  };

  const handleAddClick = () => {
    setSelectedPackage(null);
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setSelectedPackage(null);
  };

  const handleSuccess = () => {
    fetchPackages();
    setSelectedPackage(null);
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
          <button
            onClick={handleAddClick}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus className="w-5 h-5" />
            Add Package
          </button>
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

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <h3 className="text-sm font-medium text-red-800">Error</h3>
              <p className="text-sm text-red-700 mt-1">{error}</p>
            </div>
            <button
              onClick={() => setError('')}
              className="text-red-400 hover:text-red-600"
            >
              ×
            </button>
          </div>
        )}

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
                <Search className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                {searchTerm || filterActive !== 'all' 
                  ? 'No packages found' 
                  : 'No packages yet'}
              </h3>
              <p className="text-gray-600">
                {searchTerm || filterActive !== 'all'
                  ? 'Try adjusting your search or filter criteria'
                  : 'Get started by adding your first package'}
              </p>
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
                onDelete={() => handleDelete(pkg.id)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Dialog/Modal */}
      {openDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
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
    </div>
  );
}