import { useState, useEffect, useRef } from 'react';
import { Plus, Upload, Users, Download } from 'lucide-react';
import { Button, LoadingSpinner, Modal, PageHeader } from '@/components/ui';
import { useModal, useToast } from '@/hooks';
import {
  useClientQuery,
  useClientsQuery,
  useDeleteClientMutation,
  useInvalidateClients,
} from '@/hooks/queries';
import type { Client } from '@/types/models';
import BulkImportModal from './components/BulkImportModal';
import ClientForm from './components/ClientForm';
import ClientMetrics from './components/ClientMetrics';
import ClientProfileModal from './components/ClientProfileModal';
import ClientsTable from './components/ClientsTable';
import ExportModal from './components/ExportModal';

export default function Clients() {
  const [editingClientId, setEditingClientId] = useState<number | null>(null);
  const [selectedClientId, setSelectedClientId] = useState<number | null>(null);

  const toast = useToast();
  const toastRef = useRef(toast);
  toastRef.current = toast;
  const formModal = useModal();
  const profileModal = useModal();
  const exportModal = useModal();
  const importModal = useModal();

  const { data: clients = [], isLoading: loading, isError } = useClientsQuery();
  const { data: editingClient, isFetching: loadingEdit } = useClientQuery(editingClientId);
  const { data: selectedClient } = useClientQuery(profileModal.isOpen ? selectedClientId : null);
  const deleteClient = useDeleteClientMutation();
  const { invalidateList, invalidateDetail, updateClientInCache, prefetchClient } = useInvalidateClients();

  useEffect(() => {
    if (isError) {
      toastRef.current.error('Failed to load clients');
    }
  }, [isError]);

  const handleAddClient = () => {
    setEditingClientId(null);
    formModal.open();
  };

  const handleEditClient = async (clientId: number) => {
    try {
      setEditingClientId(clientId);
      await prefetchClient(clientId);
      formModal.open();
    } catch (error: unknown) {
      console.error('Error fetching client details:', error);
      toast.error('Failed to load client details');
      setEditingClientId(null);
    }
  };

  const handleModalSuccess = () => {
    invalidateList();
    if (editingClientId) {
      invalidateDetail(editingClientId);
    }
    formModal.close();
    setEditingClientId(null);
  };

  const handleOpenProfile = async (client: Client) => {
    try {
      setSelectedClientId(client.id);
      await prefetchClient(client.id);
      profileModal.open();
    } catch (error: unknown) {
      console.error('Error fetching client details:', error);
      toast.error('Failed to load client profile');
      setSelectedClientId(null);
    }
  };

  const handleProfileUpdate = (updatedClient: Client) => {
    updateClientInCache(updatedClient);
  };

  const handleDeleteClient = async (clientId: number) => {
    await deleteClient.mutateAsync(clientId);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Clients"
        subtitle="Manage and monitor client subscriptions and profiles"
        color="sky"
        icon={<Users size={20} />}
        actions={(
          <div className="flex gap-2">
            <Button variant="outline" onClick={exportModal.open}>
              <Download size={18} />
              Export
            </Button>
            <Button onClick={importModal.open}>
              <Upload size={18} />
              Bulk Import
            </Button>
            <Button variant="success" onClick={handleAddClient}>
              <Plus size={18} />
              Add Client
            </Button>
          </div>
        )}
      />

      <ClientMetrics clients={clients} />

      <ClientsTable
        clients={clients}
        loading={loading}
        loadingEdit={loadingEdit}
        onOpenProfile={handleOpenProfile}
        onEditClient={handleEditClient}
      />

      <ClientForm
        isOpen={formModal.isOpen}
        clientId={editingClientId}
        client={editingClient}
        onClose={() => { formModal.close(); setEditingClientId(null); }}
        onSuccess={handleModalSuccess}
      />

      {profileModal.isOpen && selectedClientId && (
        selectedClient ? (
          <ClientProfileModal
            client={selectedClient}
            onClose={() => { profileModal.close(); setSelectedClientId(null); }}
            onUpdate={handleProfileUpdate}
            onDelete={handleDeleteClient}
          />
        ) : (
          <Modal isOpen onClose={() => { profileModal.close(); setSelectedClientId(null); }} size="lg">
            <div className="flex items-center justify-center py-16">
              <LoadingSpinner size="lg" message="Loading client profile..." />
            </div>
          </Modal>
        )
      )}

      <ExportModal
        isOpen={exportModal.isOpen}
        onClose={exportModal.close}
        filteredClients={clients}
      />

      <BulkImportModal
        isOpen={importModal.isOpen}
        onClose={importModal.close}
        existingClients={clients}
        onImportSuccess={invalidateList}
      />
    </div>
  );
}
