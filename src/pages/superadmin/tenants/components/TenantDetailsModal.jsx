import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { X, Edit2, Save, XCircle, Settings, ExternalLink, CheckCircle, AlertCircle, Building2, Users, Package, Calendar } from 'lucide-react';

import { tenantService } from '../../../../services/superadmin';
import LoadingSpinner from '../../../../components/ui/LoadingSpinner';

const TenantDetailsModal = ({ tenant, onClose, onUpdate }) => {
  const navigate = useNavigate();
  
  // State
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    displayName: '',
    subscriptionTier: 'basic',
    pricePerClient: 0
  });
  const [errors, setErrors] = useState({});

  // Initialize form data
  useEffect(() => {
    if (tenant) {
      setFormData({
        displayName: tenant.displayName,
        subscriptionTier: tenant.subscriptionTier,
        pricePerClient: tenant.pricePerClient
      });
    }
  }, [tenant]);

  // Handle backdrop click
  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  // Handle escape key
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape') {
        if (isEditing) {
          handleCancelEdit();
        } else {
          onClose();
        }
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isEditing, onClose]);

  // Validate field
  const validateField = (name, value) => {
    switch (name) {
      case 'displayName':
        if (!value || value.trim().length === 0) {
          return 'Display name is required';
        }
        if (value.trim().length < 3) {
          return 'Display name must be at least 3 characters';
        }
        if (value.trim().length > 100) {
          return 'Display name must not exceed 100 characters';
        }
        return '';

      case 'pricePerClient':
        if (value === '' || value === null) {
          return 'Price per client is required';
        }
        if (isNaN(value) || parseFloat(value) < 0) {
          return 'Price must be a positive number';
        }
        return '';

      default:
        return '';
    }
  };

  // Handle input change
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });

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
      pricePerClient: tenant.pricePerClient
    });
    setErrors({});
    setIsEditing(false);
  };

  // Save changes
  const handleSave = async () => {
    // Validate all fields
    const newErrors = {};
    Object.keys(formData).forEach(key => {
      const error = validateField(key, formData[key]);
      if (error) {
        newErrors[key] = error;
      }
    });

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setSaving(true);

    try {
      const result = await tenantService.updateTenant(tenant.id, {
        displayName: formData.displayName.trim(),
        subscriptionTier: formData.subscriptionTier,
        pricePerClient: parseFloat(formData.pricePerClient)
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
    } catch (error) {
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

  // Status badge
  const StatusBadge = ({ status }) => {
    const styles = {
      ACTIVE: 'bg-green-100 text-green-700 border-green-200',
      SUSPENDED: 'bg-yellow-100 text-yellow-700 border-yellow-200',
      CANCELLED: 'bg-red-100 text-red-700 border-red-200'
    };

    const icons = {
      ACTIVE: CheckCircle,
      SUSPENDED: AlertCircle,
      CANCELLED: XCircle
    };

    const Icon = icons[status] || AlertCircle;

    return (
      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium border ${styles[status]}`}>
        <Icon size={14} />
        {status}
      </span>
    );
  };

  // Quick stat card
  const StatCard = ({ icon: Icon, label, value, color = "gray" }) => {
    const colorStyles = {
      gray: 'bg-gray-50 text-gray-600',
      green: 'bg-green-50 text-green-600',
      blue: 'bg-blue-50 text-blue-600',
      purple: 'bg-purple-50 text-purple-600'
    };

    return (
      <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
        <div className={`p-2 rounded-lg ${colorStyles[color]}`}>
          <Icon size={20} />
        </div>
        <div>
          <p className="text-xs text-gray-500">{label}</p>
          <p className="text-lg font-semibold text-gray-800">{value}</p>
        </div>
      </div>
    );
  };

  if (!tenant) return null;

  return (
    <div
      className="fixed inset-0 bg-white/10 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      onClick={handleBackdropClick}
    >
      <div
        className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between bg-gradient-to-r from-green-50 to-emerald-50">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <h2 className="text-xl font-bold text-gray-800">
                {tenant.displayName}
              </h2>
              <StatusBadge status={tenant.status} />
            </div>
            <a
              href={`https://${tenant.subdomain}.cortexautobill.com`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-gray-600 hover:text-green-600 flex items-center gap-1 transition-colors"
            >
              {tenant.subdomain}.cortexautobill.com
              <ExternalLink size={12} />
            </a>
          </div>

          <button
            onClick={onClose}
            className="p-2 hover:bg-white rounded-lg transition-colors"
          >
            <X size={20} className="text-gray-500" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          {/* View Mode */}
          {!isEditing ? (
            <div className="space-y-6">
              {/* Basic Info Section */}
              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
                  Tenant Information
                </h3>
                
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="text-xs text-gray-500">Display Name</label>
                    <p className="text-sm font-medium text-gray-800 mt-1">
                      {tenant.displayName}
                    </p>
                  </div>

                  <div>
                    <label className="text-xs text-gray-500">Subscription Tier</label>
                    <p className="text-sm font-medium text-gray-800 mt-1 capitalize">
                      {tenant.subscriptionTier}
                    </p>
                  </div>

                  <div>
                    <label className="text-xs text-gray-500">Price per Client</label>
                    <p className="text-sm font-medium text-gray-800 mt-1">
                      KES {tenant.pricePerClient.toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>

              {/* Quick Stats */}
              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
                  Quick Statistics
                </h3>
                
                <div className="grid grid-cols-2 gap-4">
                  <StatCard
                    icon={Users}
                    label="Users"
                    value={tenant._count?.users || 0}
                    color="blue"
                  />
                  <StatCard
                    icon={Building2}
                    label="Clients"
                    value={tenant._count?.clients || 0}
                    color="green"
                  />
                  <StatCard
                    icon={Package}
                    label="Packages"
                    value={tenant._count?.packages || 0}
                    color="purple"
                  />
                  <StatCard
                    icon={Calendar}
                    label="Created"
                    value={new Date(tenant.createdAt).toLocaleDateString('en-US', { 
                      month: 'short', 
                      day: 'numeric',
                      year: 'numeric'
                    })}
                    color="gray"
                  />
                </div>
              </div>

              {/* Additional Info */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex gap-3">
                  <AlertCircle className="text-blue-600 flex-shrink-0" size={20} />
                  <div>
                    <p className="text-sm font-medium text-blue-800">Tenant ID</p>
                    <p className="text-sm text-blue-700 mt-1 font-mono">
                      {tenant.id}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* Edit Mode */
            <div className="space-y-6">
              <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
                Edit Tenant Information
              </h3>

              {/* Display Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Display Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="displayName"
                  value={formData.displayName}
                  onChange={handleChange}
                  className={`block w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 ${
                    errors.displayName ? 'border-red-300' : 'border-gray-300'
                  }`}
                  placeholder="e.g., Starlight ISP Ltd"
                  disabled={saving}
                />
                {errors.displayName && (
                  <p className="mt-1 text-xs text-red-600">{errors.displayName}</p>
                )}
              </div>

              {/* Subscription Tier */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Subscription Tier <span className="text-red-500">*</span>
                </label>
                <select
                  name="subscriptionTier"
                  value={formData.subscriptionTier}
                  onChange={handleChange}
                  className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                  disabled={saving}
                >
                  <option value="basic">Basic</option>
                  <option value="pro">Pro</option>
                  <option value="enterprise">Enterprise</option>
                </select>
              </div>

              {/* Price per Client */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Price per Client (KES) <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  name="pricePerClient"
                  value={formData.pricePerClient}
                  onChange={handleChange}
                  step="0.01"
                  min="0"
                  className={`block w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 ${
                    errors.pricePerClient ? 'border-red-300' : 'border-gray-300'
                  }`}
                  placeholder="e.g., 15.00"
                  disabled={saving}
                />
                {errors.pricePerClient && (
                  <p className="mt-1 text-xs text-red-600">{errors.pricePerClient}</p>
                )}
                <p className="mt-1 text-xs text-gray-500">
                  Amount charged per client managed by this tenant
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-gray-200 bg-gray-50 flex items-center justify-between gap-3">
          {!isEditing ? (
            <>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleEdit}
                  className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                >
                  <Edit2 size={16} />
                  Edit
                </button>

                <button
                  onClick={handleOpenSettings}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <Settings size={16} />
                  Settings
                </button>
              </div>

              <button
                onClick={onClose}
                className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Close
              </button>
            </>
          ) : (
            <>
              <button
                onClick={handleCancelEdit}
                disabled={saving}
                className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
              >
                <XCircle size={16} />
                Cancel
              </button>

              <button
                onClick={handleSave}
                disabled={saving}
                className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
              >
                {saving ? (
                  <>
                    <LoadingSpinner size="sm" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save size={16} />
                    Save Changes
                  </>
                )}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default TenantDetailsModal;