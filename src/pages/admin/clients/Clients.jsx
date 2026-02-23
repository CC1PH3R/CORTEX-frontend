import { useState, useEffect } from 'react';
import { Filter, Plus, Download, Upload } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import ClientService from '../../../services/admin/client.service';
import useToast from '../../../hooks/useToast';
import ClientForm from './components/ClientForm';
import ClientProfileModal from './components/ClientProfileModal';
import ClientMetrics from './components/ClientMetrics';
import ClientsTable from './components/ClientsTable';
import ExportModal from './components/ExportModal';
import BulkImportModal from './components/BulkImportModal';
import { Button } from '../../../components/ui/Button';
import SearchInput from '../../../components/ui/SearchInput';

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

  // Client Profile Modal
  const [selectedClient, setSelectedClient] = useState(null);
  const [showProfileModal, setShowProfileModal] = useState(false);

  // Bulk Import
  const [showImportModal, setShowImportModal] = useState(false);

  // Sorting
  const [sortField, setSortField] = useState('account');
  const [sortDirection, setSortDirection] = useState('asc');

  const navigate = useNavigate();
  const toast = useToast();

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

  // ========== FILTERING & SORTING ==========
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

  // Pagination
  const totalPages = Math.ceil(sortedClients.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedClients = sortedClients.slice(startIndex, startIndex + itemsPerPage);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, statusFilter, sortField, sortDirection]);

  // ========== HANDLERS ==========
  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const handleModalSuccess = () => {
    fetchClients();
    setShowModal(false);
    setEditingClient(null);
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

  const handleOpenProfile = async (client) => {
    try {
      const fullClient = await ClientService.getById(client.id);
      setSelectedClient(fullClient);
      setShowProfileModal(true);
    } catch (error) {
      console.error('Error fetching client details:', error);
      toast.error('Failed to load client profile');
    }
  };

  const handleProfileUpdate = (updatedClient) => {
    setClients(prev => 
      prev.map(c => c.id === updatedClient.id ? updatedClient : c)
    );
  };

  const handleDeleteClient = async (clientId) => {
    try {
      await ClientService.delete(clientId);
      setClients(prev =>
        prev.map(c =>
          c.id === clientId ? { ...c, deletedAt: new Date().toISOString() } : c
        )
      );
      toast.success('Client deleted successfully');
    } catch (error) {
      console.error('Delete error:', error);
      toast.error(error.response?.data?.error || 'Failed to delete client');
    }
  };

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
          <Button
            onClick={() => setShowImportModal(true)}
            className="bg-purple-600 hover:bg-purple-700 focus:ring-purple-500 text-white"
          >
            <Upload size={18} />
            Bulk Import
          </Button>
          <Button variant="success" onClick={() => setShowExportModal(true)}>
            <Download size={18} />
            Export
          </Button>
          <Button onClick={handleAddClient}>
            <Plus size={18} />
            Add Client
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <SearchInput
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search clients by account, username or phone..."
          className="flex-1"
        />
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

      {/* Metrics */}
      <ClientMetrics clients={clients} />

      {/* Table */}
      <ClientsTable
        paginatedClients={paginatedClients}
        filteredClients={filteredClients}
        loading={loading}
        loadingEdit={loadingEdit}
        sortField={sortField}
        sortDirection={sortDirection}
        onSort={handleSort}
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={sortedClients.length}
        itemsPerPage={itemsPerPage}
        onPageChange={setCurrentPage}
        onOpenProfile={handleOpenProfile}
        onEditClient={handleEditClient}
        onDeleteClient={handleDeleteClient}
      />

      {/* Client Form Modal */}
      <ClientForm 
        isOpen={showModal}
        client={editingClient}
        onClose={handleCloseModal}
        onSuccess={handleModalSuccess}
      />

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
      <ExportModal
        isOpen={showExportModal}
        onClose={() => setShowExportModal(false)}
        filteredClients={filteredClients}
      />

      {/* Bulk Import Modal */}
      <BulkImportModal
        isOpen={showImportModal}
        onClose={() => setShowImportModal(false)}
        existingClients={clients}
        onImportSuccess={fetchClients}
      />
    </div>
  );
}
