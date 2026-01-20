import { useState, useEffect, useCallback } from 'react';
import { Search, Users, Filter, CheckSquare, Square } from 'lucide-react';
import ClientService from '../../../../services/admin/client.service';
import PackageService from '../../../../services/admin/package.service';
import toast from 'react-hot-toast';

export default function RecipientSelector({ onSelectionChange, selectedIds = [] }) {
  const [clients, setClients] = useState([]);
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Filters
  const [packageFilter, setPackageFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const hasPhoneFilter = true; // Always filter for clients with phone numbers
  const [hasCreditsFilter, setHasCreditsFilter] = useState(false);
  const [inGracePeriodFilter, setInGracePeriodFilter] = useState(false);

  const fetchClients = useCallback(async () => {
    try {
      setLoading(true);
      const params = {
        hasPhone: hasPhoneFilter ? 'true' : undefined,
        hasCredits: hasCreditsFilter ? 'true' : undefined,
        inGracePeriod: inGracePeriodFilter ? 'true' : undefined,
        packageId: packageFilter || undefined,
        status: statusFilter || undefined
      };

      // Remove undefined values
      Object.keys(params).forEach(key => params[key] === undefined && delete params[key]);

      const data = await ClientService.getClients(params);
      setClients(data);
    } catch (error) {
      console.error('Error fetching clients:', error);
      toast.error('Failed to load clients');
    } finally {
      setLoading(false);
    }
  }, [packageFilter, statusFilter, hasPhoneFilter, hasCreditsFilter, inGracePeriodFilter]);

  useEffect(() => {
    fetchPackages();
    fetchClients();
  }, [fetchClients]);

  const fetchPackages = async () => {
    try {
      const data = await PackageService.getAll();
      setPackages(data);
    } catch (error) {
      console.error('Error fetching packages:', error);
      toast.error('Failed to load packages');
    }
  };

  const filteredClients = clients.filter(client => {
    if (!searchTerm) return true;
    const search = searchTerm.toLowerCase();
    return (
      client.account?.toLowerCase().includes(search) ||
      client.username?.toLowerCase().includes(search) ||
      client.phone?.includes(search)
    );
  });

  const handleSelectAll = () => {
    const eligibleClients = filteredClients.filter(c => c.phone);
    if (selectedIds.length === eligibleClients.length) {
      onSelectionChange([]);
    } else {
      onSelectionChange(eligibleClients.map(c => c.id));
    }
  };

  const handleSelectClient = (clientId) => {
    if (selectedIds.includes(clientId)) {
      onSelectionChange(selectedIds.filter(id => id !== clientId));
    } else {
      onSelectionChange([...selectedIds, clientId]);
    }
  };

  const clearFilters = () => {
    setPackageFilter('');
    setStatusFilter('');
    setHasCreditsFilter(false);
    setInGracePeriodFilter(false);
    setSearchTerm('');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const eligibleClients = filteredClients.filter(c => c.phone);
  const eligibleCount = eligibleClients.length
  const isAllSelected = selectedIds.length === eligibleCount && eligibleCount > 0;

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
        <div className="flex items-center gap-2 mb-3">
          <Filter size={18} className="text-gray-500" />
          <h3 className="font-medium text-gray-700">Filter Recipients</h3>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Package Filter */}
          <select
            value={packageFilter}
            onChange={(e) => setPackageFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-sm"
          >
            <option value="">All Packages</option>
            {packages.map(pkg => (
              <option key={pkg.id} value={pkg.id}>
                {pkg.displayName || pkg.profileName}
              </option>
            ))}
          </select>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-sm"
          >
            <option value="">All Status</option>
            <option value="ENABLED">Enabled</option>
            <option value="DISABLED">Disabled</option>
          </select>

          {/* Has Credits Filter */}
          <label className="flex items-center gap-2 px-3 py-2 border border-gray-300 rounded-lg bg-white cursor-pointer hover:bg-gray-50">
            <input
              type="checkbox"
              checked={hasCreditsFilter}
              onChange={(e) => setHasCreditsFilter(e.target.checked)}
              className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
            />
            <span className="text-sm text-gray-700">Has Credits</span>
          </label>

          {/* In Grace Period Filter */}
          <label className="flex items-center gap-2 px-3 py-2 border border-gray-300 rounded-lg bg-white cursor-pointer hover:bg-gray-50">
            <input
              type="checkbox"
              checked={inGracePeriodFilter}
              onChange={(e) => setInGracePeriodFilter(e.target.checked)}
              className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
            />
            <span className="text-sm text-gray-700">In Grace Period</span>
          </label>
        </div>

        <div className="flex items-center gap-2 mt-3">
          <button
            onClick={clearFilters}
            className="text-sm text-blue-600 hover:text-blue-700 font-medium"
          >
            Clear Filters
          </button>
          <span className="text-xs text-gray-500">
            • {filteredClients.length} clients found ({eligibleCount} with phone)
          </span>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
        <input
          type="text"
          placeholder="Search by account, name, or phone..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
        />
      </div>

      {/* Selection Header */}
      <div className="flex items-center justify-between bg-blue-50 border border-blue-200 rounded-lg p-3">
        <div className="flex items-center gap-3">
          <button
            onClick={handleSelectAll}
            className="flex items-center gap-2 text-sm font-medium text-blue-700 hover:text-blue-800"
          >
            {isAllSelected ? <CheckSquare size={18} /> : <Square size={18} />}
            {isAllSelected ? 'Deselect All' : 'Select All'}
          </button>
          <Users size={16} className="text-blue-600" />
          <span className="text-sm font-medium text-blue-900">
            {selectedIds.length} selected
          </span>
        </div>
      </div>

      {/* Client List */}
      <div className="border border-gray-200 rounded-lg overflow-hidden max-h-96 overflow-y-auto">
        {filteredClients.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <Users size={48} className="mx-auto mb-3 text-gray-300" />
            <p>No clients found</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {filteredClients.map(client => {
              const hasPhone = !!client.phone;
              const isSelected = selectedIds.includes(client.id);

              return (
                <label
                  key={client.id}
                  className={`flex items-center gap-3 p-3 hover:bg-gray-50 transition-colors ${
                    !hasPhone ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
                  } ${isSelected ? 'bg-blue-50' : ''}`}
                >
                  <input
                    type="checkbox"
                    checked={isSelected}
                    disabled={!hasPhone}
                    onChange={() => hasPhone && handleSelectClient(client.id)}
                    className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {client.account}
                      </p>
                      {client.routerStatus === 'ENABLED' && (
                        <span className="inline-flex px-2 py-0.5 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                          Active
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-3 mt-1">
                      <p className="text-xs text-gray-500">
                        {client.username || 'No name'}
                      </p>
                      <span className="text-xs text-gray-400">•</span>
                      <p className="text-xs text-gray-500">
                        {client.phone || 'No phone'}
                      </p>
                      {client.package && (
                        <>
                          <span className="text-xs text-gray-400">•</span>
                          <p className="text-xs text-gray-500">
                            {client.package.displayName || client.package.profileName}
                          </p>
                        </>
                      )}
                    </div>
                  </div>
                </label>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
