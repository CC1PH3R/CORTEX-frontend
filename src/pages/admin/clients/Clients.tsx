import { useState, useEffect } from 'react';
import { Plus, Download, Upload } from 'lucide-react';
import ClientService from '../../../services/admin/client.service';
import useToast from '../../../hooks/useToast';
import useModal from '../../../hooks/useModal';
import ClientForm from './components/ClientForm';
import ClientProfileModal from './components/ClientProfileModal';
import ClientMetrics from './components/ClientMetrics';
import ClientsTable from './components/ClientsTable';
import ExportModal from './components/ExportModal';
import BulkImportModal from './components/BulkImportModal';
import { Button } from '../../../components/ui/Button';
import type { Client } from '../../../types/models';
import { extractApiError } from '../../../services/utils';

export default function Clients() {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [loadingEdit, setLoadingEdit] = useState(false);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);

  const toast = useToast();
  const formModal = useModal();
  const profileModal = useModal();
  const exportModal = useModal();
  const importModal = useModal();

  useEffect(() => {
    fetchClients();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchClients = async () => {
    try {
      setLoading(true);
      const data = await ClientService.getAll();
      setClients(data);
    } catch (error: unknown) {
      console.error('Error fetching clients:', error);
      toast.error('Failed to load clients');
    } finally {
      setLoading(false);
    }
  };

  const handleAddClient = () => {
    setEditingClient(null);
    formModal.open();
  };

  const handleEditClient = async (clientId: number) => {
    try {
      setLoadingEdit(true);
      const clientData = await ClientService.getById(clientId);
      setEditingClient(clientData);
      formModal.open();
    } catch (error: unknown) {
      console.error('Error fetching client details:', error);
      toast.error('Failed to load client details');
    } finally {
      setLoadingEdit(false);
    }
  };

  const handleModalSuccess = () => {
    fetchClients();
    formModal.close();
    setEditingClient(null);
  };

  const handleOpenProfile = async (client: Client) => {
    try {
      const fullClient = await ClientService.getById(client.id) as Client;
      setSelectedClient(fullClient);
      profileModal.open();
    } catch (error: unknown) {
      console.error('Error fetching client details:', error);
      toast.error('Failed to load client profile');
    }
  };

  const handleProfileUpdate = (updatedClient: Client) => {
    setClients(prev => prev.map(c => c.id === updatedClient.id ? updatedClient : c));
  };

  const handleDeleteClient = async (clientId: number) => {
    try {
      await ClientService.delete(clientId);
      setClients(prev => prev.filter(c => c.id !== clientId));
      toast.success('Client deleted successfully');
    } catch (error: unknown) {
      console.error('Delete error:', error);
      toast.error(extractApiError(error, 'Failed to delete client'));
      throw error;
    }
  };

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-slate-100">Clients</h1>
          <p className="text-sm text-gray-600 dark:text-slate-400 mt-1">
            Manage and monitor client subscriptions and profiles
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            onClick={importModal.open}
          >
            <Upload size={18} />
            Bulk Import
          </Button>
          {/* <Button variant="success" onClick={exportModal.open}>
            <Download size={18} />
            Export
          </Button> */}
          <Button variant="success" onClick={handleAddClient}>
            <Plus size={18} />
            Add Client
          </Button>
        </div>
      </div>

      {/* Metrics */}
      <ClientMetrics clients={clients} />

      {/* Table*/}
      <ClientsTable
        clients={clients}
        loading={loading}
        loadingEdit={loadingEdit}
        onOpenProfile={handleOpenProfile}
        onEditClient={handleEditClient}
      />

      {/* Client Form Modal */}
      <ClientForm
        isOpen={formModal.isOpen}
        client={editingClient}
        onClose={() => { formModal.close(); setEditingClient(null); }}
        onSuccess={handleModalSuccess}
      />

      {/* Client Profile Modal */}
      {profileModal.isOpen && selectedClient && (
        <ClientProfileModal
          client={selectedClient}
          onClose={() => { profileModal.close(); setSelectedClient(null); }}
          onUpdate={handleProfileUpdate}
          onDelete={handleDeleteClient}
        />
      )}

      {/* Export Modal */}
      <ExportModal
        isOpen={exportModal.isOpen}
        onClose={exportModal.close}
        filteredClients={clients}
      />

      {/* Bulk Import Modal */}
      <BulkImportModal
        isOpen={importModal.isOpen}
        onClose={importModal.close}
        existingClients={clients}
        onImportSuccess={fetchClients}
      />
    </div>
  );
}
