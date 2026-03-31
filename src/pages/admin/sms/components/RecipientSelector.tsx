import { useState, useEffect, useCallback } from 'react';
import { Search, Users, CheckSquare, Square } from 'lucide-react';
import ClientService from '../../../../services/admin/client.service';
import PackageService from '../../../../services/admin/package.service';
import useToast from '../../../../hooks/useToast';
import LoadingSpinner from '../../../../components/ui/LoadingSpinner';
import type { Client, Package } from '../../../../types/models';

type RecipientClient = Client & { package?: Package | null };

export default function RecipientSelector({ onSelectionChange, selectedIds = [] }: { onSelectionChange: (ids: number[]) => void; selectedIds?: number[] }) {
  const [clients, setClients] = useState<RecipientClient[]>([]);
  const [packages, setPackages] = useState<Package[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const toast = useToast();

  // Filters
  const [packageFilter, setPackageFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [locationFilter, setLocationFilter] = useState('');

  const fetchClients = useCallback(async () => {
    try {
      setLoading(true);
      const params: { hasPhone: string; packageId?: number; status?: string } = {
        hasPhone: 'true',
        packageId: packageFilter ? Number(packageFilter) : undefined,
        status: statusFilter || undefined
      };
      const data = await ClientService.getClients(params) as RecipientClient[];
      setClients(data);
    } catch (error: unknown) {
      console.error('Error fetching clients:', error);
      toast.error('Failed to load clients');
    } finally {
      setLoading(false);
    }
  }, [packageFilter, statusFilter]);

  useEffect(() => {
    fetchPackages();
    fetchClients();
  }, [fetchClients]);

  const fetchPackages = async () => {
    try {
      const data = await PackageService.getAll() as Package[];
      setPackages(data);
    } catch (error: unknown) {
      console.error('Error fetching packages:', error);
      toast.error('Failed to load packages');
    }
  };

  const filteredClients = clients.filter(client => {
    if (locationFilter && !client.location?.toLowerCase().includes(locationFilter.toLowerCase())) return false;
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

  const handleSelectClient = (clientId: number) => {
    if (selectedIds.includes(clientId)) {
      onSelectionChange(selectedIds.filter((id: number) => id !== clientId));
    } else {
      onSelectionChange([...selectedIds, clientId]);
    }
  };

  const clearFilters = () => {
    setPackageFilter('');
    setStatusFilter('');
    setLocationFilter('');
    setSearchTerm('');
  };

  const eligibleClients = filteredClients.filter(c => c.phone);
  const eligibleCount = eligibleClients.length
  const isAllSelected = selectedIds.length === eligibleCount && eligibleCount > 0;

  return (
    <div className="space-y-3">
      {/* Compact filter bar */}
      <div className="flex flex-wrap items-center gap-2 p-3 bg-gray-50 dark:bg-slate-900/50 rounded-lg border border-gray-200 dark:border-slate-700">
        <select
          value={packageFilter}
          onChange={(e) => setPackageFilter(e.target.value)}
          className="text-sm border border-gray-300 dark:border-slate-600 rounded-lg px-2 py-1.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white dark:bg-slate-800"
        >
          <option value="">All Packages</option>
          {packages.map(pkg => (
            <option key={pkg.id} value={String(pkg.id)}>
              {pkg.displayName || pkg.profileName}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="text-sm border border-gray-300 dark:border-slate-600 rounded-lg px-2 py-1.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white dark:bg-slate-800"
        >
          <option value="">All Status</option>
          <option value="ENABLED">Enabled</option>
          <option value="DISABLED">Disabled</option>
        </select>

        <input
          type="text"
          placeholder="Filter by location..."
          value={locationFilter}
          onChange={(e) => setLocationFilter(e.target.value)}
          className="bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 text-sm border border-gray-300 dark:border-slate-600 rounded-lg px-2 py-1.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none w-36"
        />

        <button
          onClick={clearFilters}
          className="text-xs text-blue-600 hover:text-blue-700 font-medium whitespace-nowrap"
        >
          Clear
        </button>
        <span className="text-xs text-gray-400 dark:text-slate-500 ml-auto">{eligibleCount} with phone</span>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-slate-500" size={16} />
        <input
          type="text"
          placeholder="Search by account, name, or phone..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 w-full pl-9 pr-4 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-sm"
        />
      </div>

      {/* Selection Header */}
      <div className="flex items-center justify-between bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-3">
        <div className="flex items-center gap-3">
          <button
            onClick={handleSelectAll}
            className="flex items-center gap-2 text-sm font-medium text-blue-700 dark:text-blue-400 hover:text-blue-800"
          >
            {isAllSelected ? <CheckSquare size={18} /> : <Square size={18} />}
            {isAllSelected ? 'Deselect All' : 'Select All'}
          </button>
          <Users size={16} className="text-blue-600 dark:text-blue-400" />
          <span className="text-sm font-medium text-blue-900 dark:text-blue-300">
            {selectedIds.length} selected
          </span>
        </div>
      </div>

      {/* Client List */}
      <div className="border border-gray-200 dark:border-slate-700 rounded-lg overflow-hidden max-h-96 overflow-y-auto">
        {loading ? (
          <div className="text-center py-8 text-gray-500 dark:text-slate-400">
            <LoadingSpinner size="sm" text="Loading clients..." />
          </div>
        ) : filteredClients.length === 0 ? (
          <div className="text-center py-12 text-gray-500 dark:text-slate-400">
            <Users size={48} className="mx-auto mb-3 text-gray-300" />
            <p>No clients found</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200 dark:divide-slate-700">
            {filteredClients.map(client => {
              const hasPhone = !!client.phone;
              const isSelected = selectedIds.includes(client.id);

              return (
                <label
                  key={client.id}
                  className={`flex items-center gap-3 p-3 hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors ${
                    !hasPhone ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
                  } ${isSelected ? 'bg-blue-50 dark:bg-blue-900/20' : ''}`}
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
                      <p className="text-sm font-medium text-gray-900 dark:text-slate-100 truncate">
                        {client.account}
                      </p>
                      {client.routerStatus === 'ENABLED' && (
                        <span className="inline-flex px-2 py-0.5 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                          Active
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-3 mt-1">
                      <p className="text-xs text-gray-500 dark:text-slate-400">
                        {client.username || 'No name'}
                      </p>
                      <span className="text-xs text-gray-400 dark:text-slate-500">•</span>
                      <p className="text-xs text-gray-500 dark:text-slate-400">
                        {client.phone || 'No phone'}
                      </p>
                      {client.package && (
                        <>
                          <span className="text-xs text-gray-400 dark:text-slate-500">•</span>
                          <p className="text-xs text-gray-500 dark:text-slate-400">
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
