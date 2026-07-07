import { useState, useEffect } from 'react';
import { Button, LoadingSpinner, Modal, ModalBody, ModalHeader } from '@/components/ui';
import { useToast } from '@/hooks';
import ClientService from '@/services/admin/client.service';
import PackageService from '@/services/admin/package.service';
import type { CreateClientRequest } from '@/types/api';
import type { Client, Package } from '@/types/models';
import ClientBasicFields from './ClientBasicFields';
import ClientBillingFields from './ClientBillingFields';
import ClientNetworkFields from './ClientNetworkFields';
import type { ClientFormData, ClientFormFieldErrors } from './clientFormTypes';
import { mapClientFormApiError, validateClientForm } from './clientFormValidation';

const emptyFormData = (client?: Client | null): ClientFormData => ({
  account: client?.account || '',
  username: client?.username || '',
  password: '',
  phone: client?.phone || '254',
  location: client?.location || '',
  packageId: client?.packageId?.toString() || '',
  service: client?.service || 'pppoe',
});

export default function ClientForm({
  isOpen = false,
  clientId = null,
  client = null,
  onClose,
  onSuccess,
}: {
  isOpen?: boolean;
  clientId?: number | null;
  client?: Client | null;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const toast = useToast();
  const isEditMode = clientId != null;
  const isLoadingClient = isOpen && isEditMode && !client;

  const [formData, setFormData] = useState<ClientFormData>(() => emptyFormData(client));
  const [packages, setPackages] = useState<Package[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<ClientFormFieldErrors>({});

  useEffect(() => {
    fetchPackages();
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    if (isEditMode) {
      if (client) {
        setFormData(emptyFormData(client));
        setError('');
        setFieldErrors({});
      }
      return;
    }
    setFormData(emptyFormData(null));
    setError('');
    setFieldErrors({});
  }, [isOpen, isEditMode, client]);

  const fetchPackages = async () => {
    try {
      const data = await PackageService.getAll();
      setPackages(data);
    } catch (error: unknown) {
      console.error('Error fetching packages:', error);
      setError('Failed to load packages. Please refresh the page.');
    }
  };

  const validateForm = () => {
    const errors = validateClientForm(formData, isEditMode);
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setFieldErrors({});

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);

    try {
      if (isEditMode) {
        await ClientService.update(client!.id!, {
          username: formData.username || undefined,
          phone: formData.phone || undefined,
          location: formData.location || undefined,
          packageId: parseInt(formData.packageId),
        });
        toast.success('Client updated successfully');
      } else {
        await ClientService.create({
          account: formData.account.trim(),
          username: formData.username.trim(),
          password: formData.password,
          phone: formData.phone || null,
          location: formData.location || null,
          packageId: parseInt(formData.packageId),
          service: formData.service,
        } as CreateClientRequest);
        toast.success('Client created successfully');
      }

      onSuccess();
    } catch (error: unknown) {
      console.error(`Error ${isEditMode ? 'updating' : 'creating'} client:`, error);
      const mapped = mapClientFormApiError(error, isEditMode);
      setFieldErrors(mapped.fieldErrors);
      setError(mapped.error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const clearFieldError = (field: string) => {
    if (fieldErrors[field]) {
      setFieldErrors({ ...fieldErrors, [field]: '' });
    }
  };

  const handleAccountChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const value = e.target.value.replace(/[^a-zA-Z0-9_-]/g, '');
    setFormData({ ...formData, account: value });
    clearFieldError('account');
  };

  const handleUsernameChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, username: e.target.value });
    clearFieldError('username');
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, password: e.target.value });
    clearFieldError('password');
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    let value = e.target.value.replace(/\D/g, '');
    if (!value.startsWith('254')) {
      value = '254';
    }
    if (value.length > 12) {
      value = value.slice(0, 12);
    }
    setFormData({ ...formData, phone: value });
    clearFieldError('phone');
  };

  const handlePackageChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, packageId: e.target.value });
    clearFieldError('packageId');
  };

  const handleLocationChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, location: e.target.value });
    clearFieldError('location');
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="xl">
      <ModalHeader>
        <h2 className="text-lg font-semibold text-gray-900 dark:text-slate-100">
          {isEditMode ? 'Edit Client' : 'Add New Client'}
        </h2>
      </ModalHeader>

      <ModalBody>
        {isLoadingClient ? (
          <div className="flex items-center justify-center py-16">
            <LoadingSpinner size="lg" message="Loading client details..." />
          </div>
        ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-800">{error}</p>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">
            <ClientBasicFields
              formData={formData}
              fieldErrors={fieldErrors}
              isEditMode={isEditMode}
              onAccountChange={handleAccountChange}
              onUsernameChange={handleUsernameChange}
              onPasswordChange={handlePasswordChange}
            />
            <ClientNetworkFields
              formData={formData}
              fieldErrors={fieldErrors}
              onPhoneChange={handlePhoneChange}
              onLocationChange={handleLocationChange}
            />
            <ClientBillingFields
              formData={formData}
              fieldErrors={fieldErrors}
              packages={packages}
              isEditMode={isEditMode}
              onPackageChange={handlePackageChange}
            />
          </div>

          <div className="bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-slate-700">
            <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting} loading={isSubmitting}>
              {isSubmitting
                ? (isEditMode ? 'Updating...' : 'Creating...')
                : (isEditMode ? 'Update Client' : 'Create Client')
              }
            </Button>
          </div>
        </form>
        )}
      </ModalBody>
    </Modal>
  );
}
