import { useState, useEffect } from 'react';
import { User, Phone, Lock, Package as PackageIcon } from 'lucide-react';
import { Modal, ModalHeader, ModalBody } from '../../../../components/ui/Modal';
import { FormField } from '../../../../components/ui/Form';
import useToast from '../../../../hooks/useToast';
import { Button } from '../../../../components/ui/Button';
import ClientService from '../../../../services/admin/client.service';
import PackageService from '../../../../services/admin/package.service';
import type { Package, Client } from '../../../../types/models';
import type { CreateClientRequest } from '../../../../types/api';

export default function ClientForm({ isOpen = false, client = null, onClose, onSuccess }: { isOpen?: boolean; client?: Client | null; onClose: () => void; onSuccess: () => void }) {
  const toast = useToast();
  const isEditMode = !!client;

  const [formData, setFormData] = useState({
    account: client?.account || '',
    username: client?.username || '',
    password: '',
    phone: client?.phone || '254',
    location: client?.location || '',
    packageId: client?.packageId?.toString() || '',
    service: client?.service || 'pppoe'
  });

  const [packages, setPackages] = useState<Package[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    fetchPackages();
  }, []);

  useEffect(() => {
    if (isOpen) {
      setFormData({
        account: client?.account || '',
        username: client?.username || '',
        password: '',
        phone: client?.phone || '254',
        location: client?.location || '',
        packageId: client?.packageId?.toString() || '',
        service: client?.service || 'pppoe'
      });
      setError('');
      setFieldErrors({});
    }
  }, [isOpen, client?.id]);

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
    const errors: Record<string, string> = {};

    // Validate account (only for create mode)
    if (!isEditMode) {
      if (!formData.account.trim()) {
        errors.account = 'Account ID is required';
      } else if (formData.account.length < 3) {
        errors.account = 'Account must be at least 3 characters';
      } else if (!/^[a-zA-Z0-9_-]+$/.test(formData.account)) {
        errors.account = 'Account can only contain letters, numbers, hyphens and underscores';
      }
    }

    // Validate username
    if (formData.username && formData.username.length < 3) {
      errors.username = 'Username must be at least 3 characters';
    } else if (formData.username && formData.username.length > 50) {
      errors.username = 'Username cannot exceed 50 characters';
    } else if (formData.username && !/^[a-zA-Z0-9 _-]+$/.test(formData.username)) {
      errors.username = 'Username can only contain letters, numbers, spaces, hyphens and underscores';
    } else if (!formData.username) {
      errors.username = 'Username cannot be empty';
    }

    // Validate password (only required for create mode)
    if (!isEditMode) {
      if (!formData.password.trim()) {
        errors.password = 'Password is required';
      } else if (formData.password.length < 6) {
        errors.password = 'Password must be at least 6 characters';
      }
    } else {
      // In edit mode, password is optional but must be valid if provided
      if (formData.password && formData.password.length < 6) {
        errors.password = 'Password must be at least 6 characters';
      }
    }

    // Validate phone
    if (formData.phone && formData.phone.length !== 12) {
      errors.phone = 'Phone must be in format 254XXXXXXXXX (12 digits)';
    } else if (formData.phone && !/^254[17]\d{8}$/.test(formData.phone)) {
      errors.phone = 'Invalid Kenyan phone number (must start with 2547 or 2541)';
    }

    // Validate package
    if (!formData.packageId) {
      errors.packageId = 'Please select a package';
    }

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
        // Update existing client
        const updateData = {
          username: formData.username || undefined,
          phone: formData.phone || undefined,
          location: formData.location || undefined,
          packageId: parseInt(formData.packageId)
        };

        await ClientService.update(client!.id!, updateData);
        toast.success('Client updated successfully');
      } else {
        // Create new client
        await ClientService.create({
          account: formData.account.trim(),
          username: formData.username.trim(),
          password: formData.password,
          phone: formData.phone || null,
          location: formData.location || null,
          packageId: parseInt(formData.packageId),
          service: formData.service
        } as CreateClientRequest);
        toast.success('Client created successfully');
      }
      
      onSuccess();
    } catch (error: unknown) {
      console.error(`Error ${isEditMode ? 'updating' : 'creating'} client:`, error);
      const err = error as { response?: { status?: number; data?: { error?: string; message?: string; field?: string; errors?: Array<{ path?: string; msg?: string }> } } };
      
      // Handle validation errors from backend (express-validator)
      if (err.response?.data?.errors && Array.isArray(err.response.data.errors)) {
        const backendErrors: Record<string, string> = {};
        err.response.data.errors.forEach((e) => {
          // Map express-validator errors to form fields
          if (e.path) {
            backendErrors[e.path] = e.msg ?? '';
          }
        });
        
        if (Object.keys(backendErrors).length > 0) {
          setFieldErrors(backendErrors);
          setError('Please fix the highlighted errors');
          return;
        }
      }
      
      // Handle 403 Forbidden - Active subscription block
      if (err.response?.status === 403) {
        const message = err.response.data?.message || 'Cannot change package while client has an active subscription';
        setError(message);
        return;
      }
      
      // Handle specific error messages with field highlighting
      if (err.response?.data?.error) {
        const errorMsg = err.response.data.error;
        const errorField = err.response.data.field; // Backend can hint which field has the error
        
        // If backend provides field hint, use it
        if (errorField) {
          setFieldErrors({ [errorField]: errorMsg });
          setError('Please correct the highlighted field');
          return;
        }
        
        // Otherwise, map specific errors to fields by message content
        if (errorMsg.toLowerCase().includes('phone') || errorMsg.toLowerCase().includes('phone number')) {
          setFieldErrors({ phone: errorMsg });
          setError('Please correct the highlighted field');
        } else if (errorMsg.toLowerCase().includes('account')) {
          setFieldErrors({ account: errorMsg });
          setError('Please correct the highlighted field');
        } else if (errorMsg.toLowerCase().includes('username')) {
          setFieldErrors({ username: errorMsg });
          setError('Please correct the highlighted field');
        } else if (errorMsg.toLowerCase().includes('package')) {
          setFieldErrors({ packageId: errorMsg });
          setError('Please correct the highlighted field');
        } else {
          setError(errorMsg);
        }
      } else if (err.response?.status === 409) {
        // Conflict - likely duplicate account or phone
        const errorMsg = err.response?.data?.error || 'Client already exists or phone number is in use';
        if (errorMsg.toLowerCase().includes('phone')) {
          setFieldErrors({ phone: errorMsg });
          setError('Please correct the highlighted field');
        } else if (errorMsg.toLowerCase().includes('account')) {
          setFieldErrors({ account: errorMsg });
          setError('Please correct the highlighted field');
        } else {
          setError(errorMsg);
        }
      } else if (err.response?.status === 404) {
        setFieldErrors({ packageId: 'Package not found' });
        setError('Please select a different package.');
      } else {
        setError(`Failed to ${isEditMode ? 'update' : 'create'} client. Please try again.`);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAccountChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const value = e.target.value;
    // Allow only alphanumeric, hyphens, and underscores
    const sanitized = value.replace(/[^a-zA-Z0-9_-]/g, '');
    setFormData({ ...formData, account: sanitized });
    if (fieldErrors.account) {
      setFieldErrors({ ...fieldErrors, account: '' });
    }
  };

  const handleUsernameChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, username: e.target.value });
    if (fieldErrors.username) {
      setFieldErrors({ ...fieldErrors, username: '' });
    }
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, password: e.target.value });
    if (fieldErrors.password) {
      setFieldErrors({ ...fieldErrors, password: '' });
    }
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    let value = e.target.value;
    
    // Remove any non-digit characters
    value = value.replace(/\D/g, '');
    
    // Ensure it starts with 254
    if (!value.startsWith('254')) {
      value = '254';
    }
    
    // Limit to 12 digits (254 + 9 digits)
    if (value.length > 12) {
      value = value.slice(0, 12);
    }
    
    setFormData({ ...formData, phone: value });
    if (fieldErrors.phone) {
      setFieldErrors({ ...fieldErrors, phone: '' });
    }
  };

  const handlePackageChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, packageId: e.target.value });
    if (fieldErrors.packageId) {
      setFieldErrors({ ...fieldErrors, packageId: '' });
    }
  };

  const handleLocationChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, location: e.target.value });
    if (fieldErrors.location) {
      setFieldErrors({ ...fieldErrors, location: '' });
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="xl">
      <ModalHeader>
        <h2 className="text-lg font-semibold text-gray-900 dark:text-slate-100">
          {isEditMode ? 'Edit Client' : 'Add New Client'}
        </h2>
      </ModalHeader>

      <ModalBody>
        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Global Error Message */}
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-800">{error}</p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">
          {/* Account ID Field */}
          <FormField
            label="Account ID"
            required={!isEditMode}
            error={fieldErrors.account}
            helperText={isEditMode ? 'Account ID cannot be changed after creation' : 'MikroTik PPPoE Account ID (e.g, NET001, PPP-001)'}
          >
            <div className="relative">
              <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-slate-500" size={18} />
              <input
                id="name"
                type="text"
                required={!isEditMode}
                value={formData.account}
                onChange={handleAccountChange}
                placeholder="e.g. NET001"
                disabled={isEditMode}
                className={`w-full pl-10 pr-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-colors ${
                  isEditMode
                    ? 'bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-slate-400 cursor-not-allowed'
                    : fieldErrors.account
                      ? 'bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 border-red-300' 
                      : 'bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 border-gray-300 dark:border-slate-600'
                }`}
              />
            </div>
          </FormField>

          {/* Username Field */}
          <FormField
            label="Username"
            required
            error={fieldErrors.username}
            helperText="Client name (can include spaces)"
          >
            <div className="relative">
              <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-slate-500" size={18} />
              <input
                id="username"
                type="text"
                value={formData.username}
                onChange={handleUsernameChange}
                placeholder="e.g. John Doe"
                className={`bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 w-full pl-10 pr-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-colors ${
                  fieldErrors.username ? 'border-red-300 bg-red-50' : 'border-gray-300 dark:border-slate-600'
                }`}
              />
            </div>
          </FormField>

          {/* Password Field - Hidden in edit mode */}
          {!isEditMode && (
            <FormField
              label="Password"
              required
              error={fieldErrors.password}
              helperText="Minimum 6 characters"
            >
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-slate-500" size={18} />
                <input
                  id="password"
                  type="text"
                  required
                  value={formData.password}
                  onChange={handlePasswordChange}
                  placeholder="Enter secure password"
                  className={`bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 w-full pl-10 pr-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-colors ${
                    fieldErrors.password ? 'border-red-300 bg-red-50' : 'border-gray-300 dark:border-slate-600'
                  }`}
                />
              </div>
            </FormField>
          )}

          {/* Phone Field */}
          <FormField
            label="Phone Number"
            error={fieldErrors.phone}
            helperText="Format: 254XXXXXXXXX (12 digits total)"
          >
            <div className="relative">
              <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-slate-500" size={18} />
              <input
                id="phone"
                type="tel"
                value={formData.phone}
                onChange={handlePhoneChange}
                placeholder="254712345678"
                maxLength={12}
                className={`bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 w-full pl-10 pr-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-colors font-mono ${
                  fieldErrors.phone ? 'border-red-300 bg-red-50' : 'border-gray-300 dark:border-slate-600'
                }`}
              />
            </div>
          </FormField>

          {/* Location Field */}
          <FormField
            label="Location"
            error={fieldErrors.location}
            helperText="Client's physical location (optional)"
          >
            <input
              id="location"
              type="text"
              value={formData.location}
              onChange={handleLocationChange}
              placeholder="e.g. Nairobi, Karen"
              className={`bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-colors ${
                fieldErrors.location ? 'border-red-300 bg-red-50' : 'border-gray-300 dark:border-slate-600'
              }`}
            />
          </FormField>

          {/* Package Field */}
          <FormField
            label="Package"
            required
            error={fieldErrors.packageId}
            helperText={formData.packageId ? `Router Profile: ${packages.find(p => p.id === parseInt(formData.packageId))?.profileName}` : undefined}
          >
            <div className="relative">
              <PackageIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-slate-500" size={18} />
              <select
                id="package"
                required
                value={formData.packageId}
                onChange={handlePackageChange}
                className={`w-full pl-10 pr-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white dark:bg-slate-800 transition-colors ${
                  fieldErrors.packageId ? 'border-red-300 bg-red-50' : 'border-gray-300 dark:border-slate-600'
                }`}
              >
                <option value="">Select a package</option>
                {packages.map((pkg) => (
                  <option key={pkg.id} value={pkg.id}>
                    {pkg.displayName || pkg.profileName || 'Unknown Package'} | {pkg.speed}Mbps - Ksh {pkg.price}
                  </option>
                ))}
              </select>
            </div>
          </FormField>

          {/* Service Field (Read-only) */}
          {!isEditMode && (
            <FormField label="Service Type" helperText="Default service type for all clients">
              <input
                id="service"
                type="text"
                value="PPPoE"
                readOnly
                className="w-full px-4 py-2.5 border border-gray-300 dark:border-slate-600 rounded-lg bg-gray-50 dark:bg-slate-900/50 text-gray-600 dark:text-slate-400 cursor-not-allowed"
              />
            </FormField>
          )}
        </div>

        {/* Action Buttons */}
        <div className="bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-slate-700">
          <Button
            variant="outline"
            onClick={onClose}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={isSubmitting}
            loading={isSubmitting}
          >
            {isSubmitting
              ? (isEditMode ? 'Updating...' : 'Creating...')
              : (isEditMode ? 'Update Client' : 'Create Client')
            }
          </Button>
        </div>
      </form>
      </ModalBody>
    </Modal>
  );
}
