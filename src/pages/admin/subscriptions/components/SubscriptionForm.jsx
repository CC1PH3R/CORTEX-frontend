import { useState, useEffect } from 'react';
import { X, Save, User, Package, Calendar, Activity } from 'lucide-react';
import SubscriptionService from '../../../services/subscription.service';
import toast from 'react-hot-toast';

export default function SubscriptionForm({ clients = [], packages = [], subscription, onClose, onSuccess }) {
  const [loading, setLoading] = useState(false);

  // Format dates for form inputs
  const formatDateForInput = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toISOString().split('T')[0];
  };

  const [formData, setFormData] = useState({
    clientId: '',
    packageId: '',
    status: 'ACTIVE',
    startDate: formatDateForInput(new Date()),
    endDate: ''
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (subscription) {
      setFormData({
        ...subscription,
        clientId: subscription.client?.id || subscription.clientId || '',
        packageId: subscription.package?.id || subscription.packageId || '',
        startDate: formatDateForInput(subscription.startDate),
        endDate: formatDateForInput(subscription.endDate),
        status: subscription.status || 'ACTIVE'
      });
    }
  }, [subscription]);

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.clientId) newErrors.clientId = 'Client is required';
    if (!formData.packageId) newErrors.packageId = 'Package is required';
    if (!formData.startDate) newErrors.startDate = 'Start date is required';
    if (!formData.status) newErrors.status = 'Status is required';
    
    if (formData.endDate && formData.startDate && new Date(formData.endDate) <= new Date(formData.startDate)) {
      newErrors.endDate = 'End date must be after start date';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      toast.error('Please fix form errors');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        clientId: formData.clientId,
        packageId: formData.packageId,
        status: formData.status,
        startDate: formData.startDate,
        endDate: formData.endDate
      };
      
      if (formData.id) {
        await SubscriptionService.update(formData.id, payload);
        toast.success('Subscription updated successfully');
      } else {
        await SubscriptionService.create(payload);
        toast.success('Subscription created successfully');
      }
      
      onSuccess();
      onClose();
    } catch (error) {
      console.error('Form submission error:', error);
      toast.error(error.message || 'Failed to save subscription');
    } finally {
      setLoading(false);
    }
  };

  const statusOptions = [
    { value: 'ACTIVE', label: 'Active', color: 'text-green-600' },
    { value: 'SUSPENDED', label: 'Suspended', color: 'text-red-600' },
    { value: 'EXPIRED', label: 'Expired', color: 'text-gray-600' }
  ];

  return (
    <div className="max-h-[90vh] flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-6 border-b border-gray-200">
        <h2 className="text-xl font-semibold text-gray-900">
          {formData.id ? 'Edit Subscription' : 'Create New Subscription'}
        </h2>
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-gray-600 transition-colors"
        >
          <X size={24} />
        </button>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto">
        <div className="p-6 space-y-6">
          {/* Client Selection */}
          <div>
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
              <User size={16} />
              Client *
            </label>
            <select
              value={formData.clientId}
              onChange={(e) => setFormData({ ...formData, clientId: e.target.value })}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                errors.clientId ? 'border-red-300' : 'border-gray-300'
              }`}
              required
            >
              <option value="">Select a client</option>
              {clients.map(client => (
                <option key={client.id} value={client.id}>
                  {client.name}
                </option>
              ))}
            </select>
            {errors.clientId && <p className="mt-1 text-sm text-red-600">{errors.clientId}</p>}
          </div>

          {/* Package Selection */}
          <div>
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
              <Package size={16} />
              Package *
            </label>
            <select
              value={formData.packageId}
              onChange={(e) => setFormData({ ...formData, packageId: e.target.value })}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                errors.packageId ? 'border-red-300' : 'border-gray-300'
              }`}
              required
            >
              <option value="">Select a package</option>
              {packages.map(pkg => (
                <option key={pkg.id} value={pkg.id}>
                  {pkg.name} {pkg.description && `(${pkg.description})`}
                </option>
              ))}
            </select>
            {errors.packageId && <p className="mt-1 text-sm text-red-600">{errors.packageId}</p>}
          </div>

          {/* Status Selection */}
          <div>
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
              <Activity size={16} />
              Status *
            </label>
            <select
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                errors.status ? 'border-red-300' : 'border-gray-300'
              }`}
            >
              {statusOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            {errors.status && <p className="mt-1 text-sm text-red-600">{errors.status}</p>}
          </div>

          {/* Date Fields */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                <Calendar size={16} />
                Start Date *
              </label>
              <input
                type="date"
                value={formData.startDate}
                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                  errors.startDate ? 'border-red-300' : 'border-gray-300'
                }`}
                required
              />
              {errors.startDate && <p className="mt-1 text-sm text-red-600">{errors.startDate}</p>}
            </div>

            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                <Calendar size={16} />
                End Date
              </label>
              <input
                type="date"
                value={formData.endDate}
                onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                  errors.endDate ? 'border-red-300' : 'border-gray-300'
                }`}
              />
              {errors.endDate && <p className="mt-1 text-sm text-red-600">{errors.endDate}</p>}
            </div>
          </div>

          {/* Selected Package Info */}
          {formData.packageId && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h4 className="text-sm font-medium text-blue-900 mb-2">Selected Package Details</h4>
              {packages.find(pkg => pkg.id === formData.packageId) && (
                <div className="text-sm text-blue-800">
                  <p><strong>Name:</strong> {packages.find(pkg => pkg.id === formData.packageId)?.name}</p>
                  <p><strong>Description:</strong> {packages.find(pkg => pkg.id === formData.packageId)?.description}</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 p-6 border-t border-gray-200 bg-gray-50">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 text-sm text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? (
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
            ) : (
              <Save size={16} />
            )}
            {formData.id ? 'Update' : 'Create'}
          </button>
        </div>
      </form>
    </div>
  );
}