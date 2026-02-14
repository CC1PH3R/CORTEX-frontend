import { useState, useEffect } from 'react';
import { Search, Filter, AlertCircle, CheckCircle, Plus, Edit2, Wallet, Download, X, Upload, Loader2, ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import ClientService from '../../../services/admin/client.service';
import SyncService from '../../../services/admin/sync.service';
import ClientForm from './components/ClientForm';
import ClientProfileModal from './components/ClientProfileModal';
import GraceStatusBadge from './components/GraceStatusBadge';

export default function Clients() {
  const [clients, setClients] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(50);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingClient, setEditingClient] = useState(null);
  const [loadingEdit, setLoadingEdit] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [exportFields, setExportFields] = useState({
    account: true,
    username: true,
    phone: true,
    location: true,
    package: true
  });

  // Client Profile Modal
  const [selectedClient, setSelectedClient] = useState(null);
  const [showProfileModal, setShowProfileModal] = useState(false);

  // Bulk Import States
  const [showImportModal, setShowImportModal] = useState(false);
  const [routerClients, setRouterClients] = useState([]);
  const [selectedClients, setSelectedClients] = useState(new Set());
  const [loadingRouterClients, setLoadingRouterClients] = useState(false);
  const [importing, setImporting] = useState(false);
  const [importSearchTerm, setImportSearchTerm] = useState('');

  // Sorting States
  const [sortField, setSortField] = useState('account');
  const [sortDirection, setSortDirection] = useState('asc');

  const navigate = useNavigate();

  useEffect(() => {
    fetchClients();
  }, []);

  const fetchClients = async () => {
    try {
      setLoading(true);
      const data = await ClientService.getAll();
      setClients(data);
      toast.success(`Loaded ${data.length} clients successfully`);
    } catch (error) {
      console.error('Error fetching clients:', error);
      toast.error('Failed to load clients');
    } finally {
      setLoading(false);
    }
  };

  const getPackageDisplayName = (pkg) => {
    if (!pkg) return 'No Package';
    return pkg.displayName || pkg.profileName || 'Unknown Package';
  };

  const filteredClients = clients.filter(client => {
    const matchesSearch = 
      client.account.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (client.username && client.username.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (client.phone && client.phone.includes(searchTerm));
    
    let matchesStatus = true;
    if (statusFilter !== 'all') {
      matchesStatus = client.routerStatus.toLowerCase() === statusFilter.toLowerCase();
    }
    
    return matchesSearch && matchesStatus;
  });

  // Sort clients
  const sortedClients = [...filteredClients].sort((a, b) => {
    let aValue, bValue;

    switch (sortField) {
      case 'account':
        aValue = a.account || '';
        bValue = b.account || '';
        break;
      case 'username':
        aValue = a.username || '';
        bValue = b.username || '';
        break;
      case 'phone':
        aValue = a.phone || '';
        bValue = b.phone || '';
        break;
      case 'location':
        aValue = a.location || '';
        bValue = b.location || '';
        break;
      case 'package':
        aValue = getPackageDisplayName(a.package);
        bValue = getPackageDisplayName(b.package);
        break;
      case 'subscriptionStart':
        aValue = a.subscription?.[0]?.startDate || '';
        bValue = b.subscription?.[0]?.startDate || '';
        break;
      case 'subscriptionEnd':
        aValue = a.subscription?.[0]?.endDate || '';
        bValue = b.subscription?.[0]?.endDate || '';
        break;
      case 'creditBalance':
        aValue = parseFloat(a.creditBalance || 0);
        bValue = parseFloat(b.creditBalance || 0);
        return sortDirection === 'asc' ? aValue - bValue : bValue - aValue;
      case 'routerStatus':
        aValue = a.routerStatus || '';
        bValue = b.routerStatus || '';
        break;
      default:
        return 0;
    }

    if (sortDirection === 'asc') {
      return aValue > bValue ? 1 : aValue < bValue ? -1 : 0;
    } else {
      return aValue < bValue ? 1 : aValue > bValue ? -1 : 0;
    }
  });

  // Pagination logic
  const totalPages = Math.ceil(sortedClients.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedClients = sortedClients.slice(startIndex, startIndex + itemsPerPage);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, statusFilter, sortField, sortDirection]);

  // Handle column sort
  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  // Render sort icon
  const renderSortIcon = (field) => {
    if (sortField !== field) {
      return <ArrowUpDown size={14} className="text-gray-400" />;
    }
    return sortDirection === 'asc' ? 
      <ArrowUp size={14} className="text-blue-600" /> : 
      <ArrowDown size={14} className="text-blue-600" />;
  };

  const getStatusBadge = (status) => {
    const statusLower = status.toLowerCase();
    
    if (statusLower === 'enabled') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
          <CheckCircle size={12} />
          Enabled
        </span>
      );
    } else if (statusLower === 'disabled') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800">
          <AlertCircle size={12} />
          Disabled
        </span>
      );
    } else {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold rounded-full bg-gray-100 text-gray-800">
          <AlertCircle size={12} />
          Unknown
        </span>
      );
    }
  };

  const formatDate = (date) => {
    if (!date) return 'N/A';
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatBalance = (balance) => {
    if (balance === undefined || balance === null) return '0.00';
    return parseFloat(balance).toFixed(2);
  };

  const handleModalSuccess = () => {
    fetchClients();
    setShowModal(false);
    setEditingClient(null);
  };

  const handleViewBalance = (clientId) => {
    navigate(`/credit-ledger?clientId=${clientId}`);
  };

  const handleAddClient = () => {
    setEditingClient(null);
    setShowModal(true);
  };

  const handleEditClient = async (clientId) => {
    try {
      setLoadingEdit(true);
      const clientData = await ClientService.getById(clientId);
      setEditingClient(clientData);
      setShowModal(true);
    } catch (error) {
      console.error('Error fetching client details:', error);
      toast.error('Failed to load client details');
    } finally {
      setLoadingEdit(false);
    }
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingClient(null);
  };

  // Open client profile
  const handleOpenProfile = async (client) => {
    try {
      // Fetch full client data with subscriptions
      const fullClient = await ClientService.getById(client.id);
      setSelectedClient(fullClient);
      setShowProfileModal(true);
    } catch (error) {
      console.error('Error fetching client details:', error);
      toast.error('Failed to load client profile');
    }
  };

  // Update client in list after profile changes
  const handleProfileUpdate = (updatedClient) => {
    setClients(prev => 
      prev.map(c => c.id === updatedClient.id ? updatedClient : c)
    );
  };

  const handleExportFieldToggle = (field) => {
    setExportFields(prev => ({
      ...prev,
      [field]: !prev[field]
    }));
  };

  const handleExport = () => {
    const selectedFields = Object.values(exportFields).filter(Boolean).length;
    if (selectedFields === 0) {
      toast.error('Please select at least one field to export');
      return;
    }

    try {
      const headers = [];
      if (exportFields.account) headers.push('Account');
      if (exportFields.username) headers.push('Username');
      if (exportFields.phone) headers.push('Phone');
      if (exportFields.location) headers.push('Location');
      if (exportFields.package) headers.push('Package');

      const rows = filteredClients.map(client => {
        const row = [];
        if (exportFields.account) row.push(`"${client.account}"`);
        if (exportFields.username) row.push(`"${client.username || 'N/A'}"`);
        if (exportFields.phone) row.push(`"${client.phone || 'N/A'}"`);
        if (exportFields.location) row.push(`"${client.location || 'N/A'}"`);
        if (exportFields.package) row.push(`"${getPackageDisplayName(client.package)}"`);
        return row.join(',');
      });

      const csvContent = [headers.join(','), ...rows].join('\n');
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      
      link.setAttribute('href', url);
      link.setAttribute('download', `clients_export_${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = 'hidden';
      
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      toast.success(`Exported ${filteredClients.length} clients successfully`);
      setShowExportModal(false);
    } catch (error) {
      console.error('Export error:', error);
      toast.error('Failed to export clients');
    }
  };

  // ========== BULK IMPORT FUNCTIONS ==========
  const handleOpenImportModal = async () => {
    setShowImportModal(true);
    setLoadingRouterClients(true);
    setRouterClients([]);
    setSelectedClients(new Set());
    setImportSearchTerm('');

    try {
      const response = await SyncService.testClients();
      
      if (response.success && response.clients) {
        const existingAccounts = new Set(clients.map(c => c.account));
        const clientsWithStatus = response.clients.map(client => ({
          ...client,
          alreadyExists: existingAccounts.has(client.name)
        }));
        
        setRouterClients(clientsWithStatus);
        toast.success(`Found ${clientsWithStatus.length} clients on router`);
      } else {
        toast.error('Failed to fetch clients from router');
      }
    } catch (error) {
      console.error('Error fetching router clients:', error);
      toast.error('Failed to connect to router');
    } finally {
      setLoadingRouterClients(false);
    }
  };

  const handleCloseImportModal = () => {
    setShowImportModal(false);
    setRouterClients([]);
    setSelectedClients(new Set());
    setImportSearchTerm('');
  };

  const handleSelectClient = (clientName) => {
    const newSelected = new Set(selectedClients);
    if (newSelected.has(clientName)) {
      newSelected.delete(clientName);
    } else {
      newSelected.add(clientName);
    }
    setSelectedClients(newSelected);
  };

  const handleSelectAll = () => {
    const availableClients = routerClients.filter(c => !c.alreadyExists);
    if (selectedClients.size === availableClients.length) {
      setSelectedClients(new Set());
    } else {
      setSelectedClients(new Set(availableClients.map(c => c.name)));
    }
  };

  const handleImportSelected = async () => {
    if (selectedClients.size === 0) {
      toast.error('Please select at least one client to import');
      return;
    }

    setImporting(true);

    try {
      const clientNames = Array.from(selectedClients);
      const response = await SyncService.syncClients(clientNames);

      if (response.success) {
        toast.success(
          `Successfully imported ${response.imported} client(s). ` +
          (response.skipped > 0 ? `${response.skipped} skipped. ` : '') +
          (response.errors > 0 ? `${response.errors} failed.` : '')
        );

        await fetchClients();
        handleCloseImportModal();
      } else {
        toast.error('Import failed');
      }
    } catch (error) {
      console.error('Import error:', error);
      toast.error(error.response?.data?.error || 'Failed to import clients');
    } finally {
      setImporting(false);
    }
  };

  const filteredRouterClients = routerClients.filter(client =>
    String(client.name).toLowerCase().includes(importSearchTerm.toLowerCase()) ||
    (client.profile && String(client.profile).toLowerCase().includes(importSearchTerm.toLowerCase()))
  );

  const availableToImport = routerClients.filter(c => !c.alreadyExists).length;

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Clients</h1>
          <p className="text-sm text-gray-600 mt-1">
            Manage and monitor client subscriptions and profiles
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleOpenImportModal}
            className="inline-flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
          >
            <Upload size={18} />
            Bulk Import
          </button>
          <button
            onClick={() => setShowExportModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
          >
            <Download size={18} />
            Export
          </button>
          <button
            onClick={handleAddClient}
            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus size={18} />
            Add Client
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="text"
            placeholder="Search clients by account, username or phone..."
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
            <option value="all">All Statuses</option>
            <option value="enabled">Enabled</option>
            <option value="disabled">Disabled</option>
          </select>
        </div>
      </div>

      {/* Client Metrics - Compact Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {/* Total Clients */}
        <div className="bg-white px-3 py-2 rounded-lg border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-gray-600">Total Clients</p>
              <p className="text-lg font-bold text-gray-900">{clients.length}</p>
            </div>
            <div className="p-2 bg-gray-100 rounded-full">
              <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
          </div>
        </div>

        {/* Active Subscription Clients (Revenue Generating) */}
        <div className="bg-gradient-to-br from-green-50 to-green-100 px-3 py-2 rounded-lg border border-green-200 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-green-700">Subscriptions</p>
              <p className="text-lg font-bold text-green-900">
                {clients.filter(c => c.subscription?.some(s => s.status === 'ACTIVE')).length}
              </p>
            </div>
            <div className="p-2 bg-green-200 rounded-full">
              <svg className="w-4 h-4 text-green-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
        </div>

        {/* Active Grace Period Clients (Non-Revenue) */}
        <div className="bg-gradient-to-br from-amber-50 to-amber-100 px-3 py-2 rounded-lg border border-amber-200 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-amber-700">Grace Period</p>
              <p className="text-lg font-bold text-amber-900">
                {clients.filter(c => c.graceUntil && new Date(c.graceUntil) > new Date() && !c.subscription?.some(s => s.status === 'ACTIVE')).length}
              </p>
            </div>
            <div className="p-2 bg-amber-200 rounded-full">
              <svg className="w-4 h-4 text-amber-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
        </div>

        {/* Inactive Clients */}
        <div className="bg-white px-3 py-2 rounded-lg border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-gray-600">Inactive</p>
              <p className="text-lg font-bold text-gray-900">
                {clients.filter(c => c.routerStatus === 'DISABLED').length}
              </p>
            </div>
            <div className="p-2 bg-gray-100 rounded-full">
              <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th 
                  onClick={() => handleSort('account')}
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors"
                >
                  <div className="flex items-center gap-2">
                    Account
                    {renderSortIcon('account')}
                  </div>
                </th>
                <th 
                  onClick={() => handleSort('username')}
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors"
                >
                  <div className="flex items-center gap-2">
                    Username
                    {renderSortIcon('username')}
                  </div>
                </th>
                <th 
                  onClick={() => handleSort('phone')}
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors"
                >
                  <div className="flex items-center gap-2">
                    Phone
                    {renderSortIcon('phone')}
                  </div>
                </th>
                <th 
                  onClick={() => handleSort('location')}
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors"
                >
                  <div className="flex items-center gap-2">
                    Location
                    {renderSortIcon('location')}
                  </div>
                </th>
                <th 
                  onClick={() => handleSort('package')}
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors"
                >
                  <div className="flex items-center gap-2">
                    Package
                    {renderSortIcon('package')}
                  </div>
                </th>
                <th 
                  onClick={() => handleSort('subscriptionStart')}
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors"
                >
                  <div className="flex items-center gap-2">
                    Subscription Start
                    {renderSortIcon('subscriptionStart')}
                  </div>
                </th>
                <th 
                  onClick={() => handleSort('subscriptionEnd')}
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors"
                >
                  <div className="flex items-center gap-2">
                    Subscription End
                    {renderSortIcon('subscriptionEnd')}
                  </div>
                </th>
                <th 
                  onClick={() => handleSort('creditBalance')}
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors"
                >
                  <div className="flex items-center gap-2">
                    Credit Balance
                    {renderSortIcon('creditBalance')}
                  </div>
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Grace Status
                </th>
                <th 
                  onClick={() => handleSort('routerStatus')}
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors"
                >
                  <div className="flex items-center gap-2">
                    Router Status
                    {renderSortIcon('routerStatus')}
                  </div>
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td colSpan="10" className="px-6 py-12 text-center text-gray-500">
                    <div className="flex items-center justify-center gap-2">
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600"></div>
                      Loading clients...
                    </div>
                  </td>
                </tr>
              ) : paginatedClients.length === 0 ? (
                <tr>
                  <td colSpan="10" className="px-6 py-12 text-center text-gray-500">
                    {filteredClients.length === 0 && searchTerm ? 
                      'No clients found matching your search.' : 
                      'No clients found. Add a client to get started.'
                    }
                  </td>
                </tr>
              ) : (
                paginatedClients.map((client) => (
                  <tr 
                    key={client.id} 
                    onClick={() => handleOpenProfile(client)}
                    className="hover:bg-gray-50 transition-colors cursor-pointer"
                  >
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{client.account}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{client.username || 'N/A'}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{client.phone || 'N/A'}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{client.location || 'N/A'}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {getPackageDisplayName(client.package)}
                      </div>
                      {client.package && client.package.price > 0 && (
                        <div className="text-xs text-gray-500">
                          KSH {client.package.price.toLocaleString()}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {client.subscription && client.subscription.length > 0 ? (
                        <div className="text-sm text-gray-900">
                          {formatDate(client.subscription[0].startDate)}
                        </div>
                      ) : (
                        <div className="text-sm text-gray-500">N/A</div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {client.subscription && client.subscription.length > 0 ? (
                        <div className="text-sm text-gray-900">
                          {formatDate(client.subscription[0].endDate)}
                        </div>
                      ) : (
                        <div className="text-sm text-gray-500">N/A</div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <span className={`text-sm font-semibold ${
                          client.creditBalance > 0 ? 'text-green-600' : 'text-gray-500'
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
                      {getStatusBadge(client.routerStatus)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center gap-3">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleEditClient(client.id);
                          }}
                          disabled={loadingEdit}
                          className="inline-flex items-center gap-1 text-sm text-blue-600 hover:text-blue-800 font-medium disabled:opacity-50"
                        >
                          <Edit2 size={14} />
                          Edit
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
              <div className="text-sm text-gray-700">
                Page {currentPage} of {totalPages}
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  className="px-3 py-1 text-sm border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Previous
                </button>
                
                {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                  let pageNum;
                  if (totalPages <= 5) {
                    pageNum = i + 1;
                  } else if (currentPage <= 3) {
                    pageNum = i + 1;
                  } else if (currentPage >= totalPages - 2) {
                    pageNum = totalPages - 4 + i;
                  } else {
                    pageNum = currentPage - 2 + i;
                  }
                  
                  return (
                    <button
                      key={pageNum}
                      onClick={() => setCurrentPage(pageNum)}
                      className={`px-3 py-1 text-sm border rounded-md transition-colors ${
                        currentPage === pageNum
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'border-gray-300 hover:bg-gray-50'
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}
                
                <button
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  className="px-3 py-1 text-sm border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        )}
        
        {/* Results count */}
        <div className="px-6 py-3 text-sm text-gray-600">
          Showing {paginatedClients.length} of {sortedClients.length} clients
        </div>
      </div>

      {/* Client Form Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div 
            className="absolute inset-0 bg-gray-900/20 backdrop-blur-sm"
            onClick={handleCloseModal}
          />
          <div className="relative bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <ClientForm 
              client={editingClient}
              onClose={handleCloseModal}
              onSuccess={handleModalSuccess}
            />
          </div>
        </div>
      )}

      {/* Client Profile Modal */}
      {showProfileModal && selectedClient && (
        <ClientProfileModal
          client={selectedClient}
          onClose={() => {
            setShowProfileModal(false);
            setSelectedClient(null);
          }}
          onUpdate={handleProfileUpdate}
        />
      )}

      {/* Export Modal */}
      {showExportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div 
            className="absolute inset-0 bg-gray-900/20 backdrop-blur-sm"
            onClick={() => setShowExportModal(false)}
          />
          <div className="relative bg-white rounded-xl shadow-2xl max-w-md w-full">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">Export Clients</h2>
                <p className="text-sm text-gray-500 mt-1">
                  Select fields to include in export
                </p>
              </div>
              <button
                onClick={() => setShowExportModal(false)}
                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-200 rounded-md transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-sm text-blue-800">
                  Exporting {filteredClients.length} client{filteredClients.length !== 1 ? 's' : ''} 
                  {(searchTerm || statusFilter !== 'all') && ' (filtered)'}
                </p>
              </div>

              <div className="space-y-3">
                <label className="text-sm font-medium text-gray-700">
                  Select Fields to Export:
                </label>
                
                <div className="space-y-2">
                  <label className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors">
                    <input
                      type="checkbox"
                      checked={exportFields.account}
                      onChange={() => handleExportFieldToggle('account')}
                      className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
                    />
                    <div className="flex-1">
                      <div className="text-sm font-medium text-gray-900">Account</div>
                      <div className="text-xs text-gray-500">Mikrotik account ID</div>
                    </div>
                  </label>

                  <label className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors">
                    <input
                      type="checkbox"
                      checked={exportFields.username}
                      onChange={() => handleExportFieldToggle('username')}
                      className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
                    />
                    <div className="flex-1">
                      <div className="text-sm font-medium text-gray-900">Username</div>
                      <div className="text-xs text-gray-500">Client username</div>
                    </div>
                  </label>

                  <label className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors">
                    <input
                      type="checkbox"
                      checked={exportFields.phone}
                      onChange={() => handleExportFieldToggle('phone')}
                      className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
                    />
                    <div className="flex-1">
                      <div className="text-sm font-medium text-gray-900">Phone</div>
                      <div className="text-xs text-gray-500">Contact number</div>
                    </div>
                  </label>

                  <label className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors">
                    <input
                      type="checkbox"
                      checked={exportFields.location}
                      onChange={() => handleExportFieldToggle('location')}
                      className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
                    />
                    <div className="flex-1">
                      <div className="text-sm font-medium text-gray-900">Location</div>
                      <div className="text-xs text-gray-500">Client location</div>
                    </div>
                  </label>

                  <label className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors">
                    <input
                      type="checkbox"
                      checked={exportFields.package}
                      onChange={() => handleExportFieldToggle('package')}
                      className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
                    />
                    <div className="flex-1">
                      <div className="text-sm font-medium text-gray-900">Package</div>
                      <div className="text-xs text-gray-500">Assigned package name</div>
                    </div>
                  </label>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 p-6 border-t border-gray-200">
              <button
                onClick={() => setShowExportModal(false)}
                className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleExport}
                className="inline-flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                <Download size={18} />
                Export CSV
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bulk Import Modal */}
      {showImportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div 
            className="absolute inset-0 bg-gray-900/20 backdrop-blur-sm"
            onClick={handleCloseImportModal}
          />
          <div className="relative bg-white rounded-xl shadow-2xl max-w-3xl w-full max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">Bulk Import Clients</h2>
                <p className="text-sm text-gray-500 mt-1">
                  Import clients from MikroTik router
                </p>
              </div>
              <button
                onClick={handleCloseImportModal}
                disabled={importing}
                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-200 rounded-md transition-colors disabled:opacity-50"
              >
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {loadingRouterClients && (
                <div className="flex flex-col items-center justify-center py-12 space-y-3">
                  <Loader2 className="w-8 h-8 text-purple-600 animate-spin" />
                  <p className="text-sm text-gray-600">Fetching clients from router...</p>
                </div>
              )}

              {!loadingRouterClients && routerClients.length > 0 && (
                <>
                  <div className="p-4 bg-purple-50 border border-purple-200 rounded-lg">
                    <div className="flex items-start gap-3">
                      <Upload className="w-5 h-5 text-purple-600 flex-shrink-0 mt-0.5" />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-purple-900">
                          Found {routerClients.length} client{routerClients.length !== 1 ? 's' : ''} on router
                        </p>
                        <p className="text-xs text-purple-700 mt-1">
                          {availableToImport} available to import • {routerClients.length - availableToImport} already in database
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
                    <div className="flex items-start gap-3">
                      <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-amber-900">
                          All imported clients will be disabled
                        </p>
                        <p className="text-xs text-amber-700 mt-1">
                          Imported clients are disabled by default to ensure subscription integrity. 
                          They will be automatically enabled when a payment is received and subscription is created.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <div className="relative flex-1">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                      <input
                        type="text"
                        placeholder="Search clients..."
                        value={importSearchTerm}
                        onChange={(e) => setImportSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none"
                      />
                    </div>
                    <button
                      onClick={handleSelectAll}
                      disabled={availableToImport === 0}
                      className="px-4 py-2 text-sm font-medium text-purple-600 border border-purple-300 rounded-lg hover:bg-purple-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {selectedClients.size === availableToImport && availableToImport > 0 
                        ? 'Deselect All' 
                        : 'Select All'
                      }
                    </button>
                  </div>

                  <div className="border border-gray-200 rounded-lg overflow-hidden">
                    <div className="max-h-96 overflow-y-auto">
                      <table className="w-full">
                        <thead className="bg-gray-50 border-b border-gray-200 sticky top-0">
                          <tr>
                            <th className="w-12 px-4 py-3"></th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Account
                            </th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Profile
                            </th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Status
                            </th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {filteredRouterClients.length === 0 ? (
                            <tr>
                              <td colSpan="4" className="px-4 py-8 text-center text-sm text-gray-500">
                                No clients found matching your search
                              </td>
                            </tr>
                          ) : (
                            filteredRouterClients.map((client) => (
                              <tr 
                                key={client.name} 
                                className={`hover:bg-gray-50 transition-colors ${
                                  client.alreadyExists ? 'opacity-50' : ''
                                }`}
                              >
                                <td className="px-4 py-3">
                                  {!client.alreadyExists && (
                                    <input
                                      type="checkbox"
                                      checked={selectedClients.has(client.name)}
                                      onChange={() => handleSelectClient(client.name)}
                                      className="w-4 h-4 text-purple-600 border-gray-300 rounded focus:ring-2 focus:ring-purple-500"
                                    />
                                  )}
                                </td>
                                <td className="px-4 py-3">
                                  <div className="text-sm font-medium text-gray-900">
                                    {client.name}
                                  </div>
                                </td>
                                <td className="px-4 py-3">
                                  <div className="text-sm text-gray-600">
                                    {client.profile || 'N/A'}
                                  </div>
                                </td>
                                <td className="px-4 py-3">
                                  {client.alreadyExists ? (
                                    <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-full bg-gray-100 text-gray-600">
                                      Already Imported
                                    </span>
                                  ) : client.disabled ? (
                                    <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-full bg-red-100 text-red-800">
                                      <AlertCircle size={12} />
                                      Disabled
                                    </span>
                                  ) : (
                                    <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-full bg-green-100 text-green-800">
                                      <CheckCircle size={12} />
                                      Enabled
                                    </span>
                                  )}
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </>
              )}

              {!loadingRouterClients && routerClients.length === 0 && (
                <div className="flex flex-col items-center justify-center py-12 space-y-3">
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center">
                    <Upload className="w-8 h-8 text-gray-400" />
                  </div>
                  <p className="text-sm text-gray-600">No clients found on router</p>
                </div>
              )}
            </div>

            {!loadingRouterClients && routerClients.length > 0 && (
              <div className="flex items-center justify-between p-6 border-t border-gray-200 bg-gray-50">
                <div className="text-sm text-gray-600">
                  {selectedClients.size} client{selectedClients.size !== 1 ? 's' : ''} selected
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={handleCloseImportModal}
                    disabled={importing}
                    className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleImportSelected}
                    disabled={importing || selectedClients.size === 0}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {importing ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Importing...
                      </>
                    ) : (
                      <>
                        <Upload size={18} />
                        Import Selected
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}