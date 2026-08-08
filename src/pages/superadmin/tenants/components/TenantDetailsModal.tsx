import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Save, XCircle, Settings, ExternalLink, AlertCircle, Building2, Users, Package, Calendar, Trash2, PauseCircle, PlayCircle } from 'lucide-react';

import { tenantService } from '@/services/superadmin';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import useToast from '@/hooks/useToast';
import { StatusBadge } from '@/components/ui/Badge';
import { StatCard } from '@/components/ui/Card';
import Button from '@/components/ui/Button/Button';
import type { Tenant } from '@/types/models';
import { formatCurrency, formatDate } from '@/utils/formatters';
import { validateRequired, validateMinLength, validateMaxLength, validateNumber } from '@/utils/validators';
import { Modal, ModalHeader, ModalBody, ModalFooter } from '@/components/ui/Modal';
import { FormField, Input, Select } from '@/components/ui/Form';

const SUBSCRIPTION_TIER_OPTIONS = [
  { value: 'basic', label: 'Basic' },
  { value: 'pro', label: 'Pro' },
  { value: 'enterprise', label: 'Enterprise' },
];

const TENANT_STATUS_MAP = {
  SUSPENDED: { variant: 'warning', label: 'Suspended' },
};

const TenantDetailsModal = ({ tenant, onClose, onUpdate, onSuspend, onDelete, initialEditing = false }: { tenant: Tenant; onClose: () => void; onUpdate?: () => Promise<void>; onSuspend?: (id: number, name: string, status: 'ACTIVE' | 'SUSPENDED') => void; onDelete?: (id: number, name: string) => void; initialEditing?: boolean }) => {
  const navigate = useNavigate();
  const toast = useToast();
  
  // State
  const [isEditing, setIsEditing] = useState(initialEditing);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    displayName: '',
    subscriptionTier: 'basic',
    pricePerClient: 0,
    hotspotCommissionPercent: 5,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Initialize form data
  useEffect(() => {
    if (tenant) {
      setFormData({
        displayName: tenant.displayName,
        subscriptionTier: tenant.subscriptionTier,
        pricePerClient: tenant.pricePerClient,
        hotspotCommissionPercent: tenant.hotspotCommissionPercent ?? 5,
      });
    }
  }, [tenant]);

  // Close modal — Cancel button handles "discard edits" within the modal
  const handleClose = () => {
    onClose();
  };

  // Validate field
  const validateField = (name: string, value: string) => {
    switch (name) {
      case 'displayName':
        return (
          validateRequired(value, 'Display name') ??
          validateMinLength(value?.trim(), 3, 'Display name') ??
          validateMaxLength(value?.trim(), 100, 'Display name') ??
          null
        );
      case 'pricePerClient':
        return (
          validateRequired(value, 'Price per client') ??
          validateNumber(value, { min: 0 }) ??
          null
        );
      case 'hotspotCommissionPercent':
        return (
          validateRequired(value, 'Hotspot commission') ??
          validateNumber(value, { min: 0, max: 100 }) ??
          null
        );
      default:
        return null;
    }
  };

  // Handle input change
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    let nextValue: string | number = value;
    if (name === 'pricePerClient' || name === 'hotspotCommissionPercent') {
      if (value.trim() === '') {
        nextValue =
          name === 'hotspotCommissionPercent'
            ? formData.hotspotCommissionPercent
            : formData.pricePerClient;
      } else {
        const parsed = parseFloat(value);
        nextValue = Number.isFinite(parsed)
          ? parsed
          : name === 'hotspotCommissionPercent'
            ? formData.hotspotCommissionPercent
            : formData.pricePerClient;
      }
    }
    setFormData({ ...formData, [name]: nextValue });

    // Clear error for this field
    if (errors[name]) {
      setErrors({ ...errors, [name]: '' });
    }
  };

  // Start editing
  const handleEdit = () => {
    setIsEditing(true);
  };

  // Cancel editing
  const handleCancelEdit = () => {
    // Reset form data to original tenant data
    setFormData({
      displayName: tenant.displayName,
      subscriptionTier: tenant.subscriptionTier,
      pricePerClient: tenant.pricePerClient,
      hotspotCommissionPercent: tenant.hotspotCommissionPercent ?? 5,
    });
    setErrors({});
    setIsEditing(false);
  };

  // Save changes
  const handleSave = async () => {
  // Validate all fields
    const newErrors: Record<string, string> = {};
    Object.keys(formData).forEach(key => {
      const value = (formData as Record<string, string | number>)[key];
      const stringValue = typeof value === 'number' ? String(value) : value;
      const error = validateField(key, stringValue);
      if (error) {
        newErrors[key] = error;
      }
    });

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const pricePerClient = Number(formData.pricePerClient);
    const hotspotCommissionPercent = Number(formData.hotspotCommissionPercent);
    if (!Number.isFinite(pricePerClient) || pricePerClient < 0) {
      setErrors((prev) => ({ ...prev, pricePerClient: 'Price per client must be a non-negative number' }));
      return;
    }
    if (!Number.isFinite(hotspotCommissionPercent) || hotspotCommissionPercent < 0 || hotspotCommissionPercent > 100) {
      setErrors((prev) => ({
        ...prev,
        hotspotCommissionPercent: 'Hotspot commission must be between 0 and 100',
      }));
      return;
    }

    setSaving(true);

    try {
      const result = await tenantService.updateTenant(tenant.id, {
        displayName: formData.displayName.trim(),
        subscriptionTier: formData.subscriptionTier,
        pricePerClient,
        hotspotCommissionPercent,
      });

      if (result.success) {
        toast.success(result.message || 'Tenant updated successfully');
        setIsEditing(false);
        
        // Call onUpdate to refresh parent component
        if (onUpdate) {
          onUpdate();
        }
      } else {
        toast.error(result.error);
      }
    } catch (error: unknown) {
      console.error('Update tenant error:', error);
      toast.error('Failed to update tenant');
    } finally {
      setSaving(false);
    }
  };

  // Navigate to settings
  const handleOpenSettings = () => {
    navigate(`/superadmin/tenants/${tenant.id}/settings`);
    onClose();
  };

  if (!tenant) return null;

  return (
    <Modal isOpen={!!tenant} onClose={handleClose} size="md">
      {/* Header */}
      <ModalHeader className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 px-6 py-4">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <h2 className="text-xl font-bold text-gray-800 dark:text-slate-200">
                {tenant.displayName}
              </h2>
              <StatusBadge status={tenant.status} customMapping={TENANT_STATUS_MAP} />
            </div>
            <a
              href={`https://${tenant.subdomain}.cortexautobill.com`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-gray-600 dark:text-slate-400 hover:text-green-600 flex items-center gap-1 transition-colors"
            >
              {tenant.subdomain}.cortexautobill.com
              <ExternalLink size={12} />
            </a>
          </div>
      </ModalHeader>

      {/* Content */}
      <ModalBody>
          {/* View Mode */}
          {!isEditing ? (
            <div className="space-y-6">
              {/* Basic Info Section */}
              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-gray-700 dark:text-slate-300 uppercase tracking-wide">
                  Tenant Information
                </h3>
                
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="text-xs text-gray-500 dark:text-slate-400">Display Name</label>
                    <p className="text-sm font-medium text-gray-800 dark:text-slate-200 mt-1">
                      {tenant.displayName}
                    </p>
                  </div>

                  <div>
                    <label className="text-xs text-gray-500 dark:text-slate-400">Subscription Tier</label>
                    <p className="text-sm font-medium text-gray-800 dark:text-slate-200 mt-1 capitalize">
                      {tenant.subscriptionTier}
                    </p>
                  </div>

                  <div>
                    <label className="text-xs text-gray-500 dark:text-slate-400">Price per Client</label>
                    <p className="text-sm font-medium text-gray-800 dark:text-slate-200 mt-1">
                      {formatCurrency(tenant.pricePerClient, 'KSH', 0)}
                    </p>
                  </div>

                  <div>
                    <label className="text-xs text-gray-500 dark:text-slate-400">Hotspot commission</label>
                    <p className="text-sm font-medium text-gray-800 dark:text-slate-200 mt-1">
                      {tenant.hotspotCommissionPercent ?? 5}%
                    </p>
                  </div>
                </div>
              </div>

              {/* Quick Stats */}
              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-gray-700 dark:text-slate-300 uppercase tracking-wide">
                  Quick Statistics
                </h3>
                
                <div className="grid grid-cols-2 gap-4">
                  <StatCard
                    icon={<Users size={20} />}
                    label="Users"
                    value={tenant._count?.users || 0}
                    color="blue"
                  />
                  <StatCard
                    icon={<Building2 size={20} />}
                    label="Clients"
                    value={tenant._count?.clients || 0}
                    color="green"
                  />
                  <StatCard
                    icon={<Package size={20} />}
                    label="Packages"
                    value={tenant._count?.packages || 0}
                    color="purple"
                  />
                  <StatCard
                    icon={<Calendar size={20} />}
                    label="Created"
                    value={formatDate(tenant.createdAt, 'short')}
                    color="gray"
                  />
                </div>
              </div>

              {/* Additional Info */}
              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                <div className="flex gap-3">
                  <AlertCircle className="text-blue-600 dark:text-blue-400 flex-shrink-0" size={20} />
                  <div>
                    <p className="text-sm font-medium text-blue-800 dark:text-blue-300">Tenant ID</p>
                    <p className="text-sm text-blue-700 dark:text-blue-400 mt-1 font-mono">
                      {tenant.id}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* Edit Mode */
            <div className="space-y-6">
              <h3 className="text-sm font-semibold text-gray-700 dark:text-slate-300 uppercase tracking-wide">
                Edit Tenant Information
              </h3>

              {/* Display Name */}
              <FormField label="Display Name" required error={errors.displayName}>
                <Input
                  type="text"
                  name="displayName"
                  value={formData.displayName}
                  onChange={handleChange}
                  placeholder="e.g., Starlight ISP Ltd"
                  hasError={!!errors.displayName}
                  disabled={saving}
                />
              </FormField>

              {/* Subscription Tier */}
              <FormField label="Subscription Tier" required>
                <Select
                  name="subscriptionTier"
                  value={formData.subscriptionTier}
                  onChange={handleChange}
                  options={SUBSCRIPTION_TIER_OPTIONS}
                  disabled={saving}
                />
              </FormField>

              {/* Price per Client */}
              <FormField
                label="Price per Client (KSH)"
                required
                error={errors.pricePerClient}
                helperText="Monthly charge per active PPPoE client"
              >
                <Input
                  type="number"
                  name="pricePerClient"
                  value={formData.pricePerClient}
                  onChange={handleChange}
                  step="0.01"
                  min="0"
                  placeholder="e.g., 15.00"
                  hasError={!!errors.pricePerClient}
                  disabled={saving}
                />
              </FormField>

              <FormField
                label="Hotspot commission (%)"
                required
                error={errors.hotspotCommissionPercent}
                helperText="Platform fee on Paid / Active / Expired hotspot collections"
              >
                <Input
                  type="number"
                  name="hotspotCommissionPercent"
                  value={formData.hotspotCommissionPercent}
                  onChange={handleChange}
                  step="0.1"
                  min="0"
                  max="100"
                  placeholder="5"
                  hasError={!!errors.hotspotCommissionPercent}
                  disabled={saving}
                />
              </FormField>
            </div>
          )}
      </ModalBody>

      {/* Footer Actions */}
      <ModalFooter>
          {!isEditing ? (
            <>
              {tenant.status === 'ACTIVE' && (
                <Button variant="warning" size="sm" onClick={() => onSuspend?.(tenant.id, tenant.displayName, 'SUSPENDED')}>
                  <PauseCircle size={16} />
                  Suspend
                </Button>
              )}
              {tenant.status === 'SUSPENDED' && (
                <Button variant="success" size="sm" onClick={() => onSuspend?.(tenant.id, tenant.displayName, 'ACTIVE')}>
                  <PlayCircle size={16} />
                  Activate
                </Button>
              )}
              <Button variant="danger" size="sm" onClick={() => onDelete?.(tenant.id, tenant.displayName)}>
                <Trash2 size={16} />
                Delete
              </Button>
            </>
          ) : (
            <>
              <Button variant="outline" onClick={handleCancelEdit} disabled={saving}>
                <XCircle size={16} />
                Cancel
              </Button>
              <Button variant="success" onClick={handleSave} loading={saving}>
                <Save size={16} />
                Save Changes
              </Button>
            </>
          )}
      </ModalFooter>
    </Modal>
  );
};

export default TenantDetailsModal;
