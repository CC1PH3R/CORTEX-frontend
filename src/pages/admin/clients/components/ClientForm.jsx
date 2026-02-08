import { useState, useEffect } from 'react';
import { X, User, Phone, Lock, Package as PackageIcon } from 'lucide-react';
import { toast } from 'react-hot-toast';
import ClientService from '../../../../services/admin/client.service';
import PackageService from '../../../../services/admin/package.service';

export default function ClientForm({ client = null, onClose, onSuccess }) {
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

  const [packages, setPackages] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    fetchPackages();
  }, []);

  const fetchPackages = async () => {
    try {
      const data = await PackageService.getAll();
      setPackages(data);
    } catch (error) {
      console.error('Error fetching packages:', error);
      setError('Failed to load packages. Please refresh the page.');
    }
  };

  const validateForm = () => {
    const errors = {};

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

  const handleSubmit = async (e) => {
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
          username: formData.username || null,
          phone: formData.phone || null,
          location: formData.location || null,
          packageId: parseInt(formData.packageId)
        };

        await ClientService.update(client.id, updateData);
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
        });
        toast.success('Client created successfully');
      }
      
      onSuccess();
    } catch (error) {
      console.error(`Error ${isEditMode ? 'updating' : 'creating'} client:`, error);
      
      // Handle validation errors from backend (express-validator)
      if (error.response?.data?.errors && Array.isArray(error.response.data.errors)) {
        const backendErrors = {};
        error.response.data.errors.forEach(err => {
          // Map express-validator errors to form fields
          if (err.path) {
            backendErrors[err.path] = err.msg;
          }
        });
        
        if (Object.keys(backendErrors).length > 0) {
          setFieldErrors(backendErrors);
          setError('Please fix the highlighted errors');
          return;
        }
      }
      
      // Handle 403 Forbidden - Active subscription block
      if (error.response?.status === 403) {
        const message = error.response.data?.message || 'Cannot change package while client has an active subscription';
        setError(message);
        return;
      }
      
      // Handle specific error messages with field highlighting
      if (error.response?.data?.error) {
        const errorMsg = error.response.data.error;
        const errorField = error.response.data.field; // Backend can hint which field has the error
        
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
      } else if (error.response?.status === 409) {
        // Conflict - likely duplicate account or phone
        const errorMsg = error.response?.data?.error || 'Client already exists or phone number is in use';
        if (errorMsg.toLowerCase().includes('phone')) {
          setFieldErrors({ phone: errorMsg });
          setError('Please correct the highlighted field');
        } else if (errorMsg.toLowerCase().includes('account')) {
          setFieldErrors({ account: errorMsg });
          setError('Please correct the highlighted field');
        } else {
          setError(errorMsg);
        }
      } else if (error.response?.status === 404) {
        setFieldErrors({ packageId: 'Package not found' });
        setError('Please select a different package.');
      } else {
        setError(`Failed to ${isEditMode ? 'update' : 'create'} client. Please try again.`);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAccountChange = (e) => {
    const value = e.target.value;
    // Allow only alphanumeric, hyphens, and underscores
    const sanitized = value.replace(/[^a-zA-Z0-9_-]/g, '');
    setFormData({ ...formData, account: sanitized });
    if (fieldErrors.account) {
      setFieldErrors({ ...fieldErrors, account: '' });
    }
  };

  const handleUsernameChange = (e) => {
    setFormData({ ...formData, username: e.target.value });
    if (fieldErrors.username) {
      setFieldErrors({ ...fieldErrors, username: '' });
    }
  };

  const handlePasswordChange = (e) => {
    setFormData({ ...formData, password: e.target.value });
    if (fieldErrors.password) {
      setFieldErrors({ ...fieldErrors, password: '' });
    }
  };

  const handlePhoneChange = (e) => {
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

  const handlePackageChange = (e) => {
    setFormData({ ...formData, packageId: e.target.value });
    if (fieldErrors.packageId) {
      setFieldErrors({ ...fieldErrors, packageId: '' });
    }
  };

  const handleLocationChange = (e) => {
    setFormData({ ...formData, location: e.target.value });
    if (fieldErrors.location) {
      setFieldErrors({ ...fieldErrors, location: '' });
    }
  };

  return (
    <div className="relative">
      {/* Header */}
      <div className="flex items-center justify-between p-6 border-b border-gray-200">
        <h2 className="text-lg font-semibold text-gray-900">
          {isEditMode ? 'Edit Client' : 'Add New Client'}
        </h2>
        <button
          onClick={onClose}
          className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-200 rounded-md transition-colors"
        >
          <X size={20} />
        </button>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="p-6">
        {/* Global Error Message */}
        {error && (
          <div className="p-3 mb-5 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-800">{error}</p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">
          {/* Account ID Field */}
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
              Account ID {!isEditMode && <span className="text-red-500">*</span>}
            </label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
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
                    ? 'bg-gray-100 text-gray-600 cursor-not-allowed'
                    : fieldErrors.account
                      ? 'border-red-300 bg-red-50' 
                      : 'border-gray-300'
                }`}
              />
            </div>
            {fieldErrors.account && (
              <p className="mt-1 text-xs text-red-600">{fieldErrors.account}</p>
            )}
            {!isEditMode && (
              <p className="mt-1 text-xs text-gray-500">
                MikroTik PPPoE Account ID (e.g, NET001, PPP-001)
              </p>
            )}
            {isEditMode && (
              <p className="mt-1 text-xs text-gray-500">
                Account ID cannot be changed after creation
              </p>
            )}
          </div>

          {/* Username Field */}
          <div>
            <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-2">
              Username {<span className="text-red-500">*</span>}
            </label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
              <input
                id="username"
                type="text"
                value={formData.username}
                onChange={handleUsernameChange}
                placeholder="e.g. John Doe"
                className={`w-full pl-10 pr-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-colors ${
                  fieldErrors.username ? 'border-red-300 bg-red-50' : 'border-gray-300'
                }`}
              />
            </div>
            {fieldErrors.username && (
              <p className="mt-1 text-xs text-red-600">{fieldErrors.username}</p>
            )}
            <p className="mt-1 text-xs text-gray-500">
              Client name (can include spaces)
            </p>
          </div>

          {/* Password Field - Hidden in edit mode */}
          {!isEditMode && (
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                Password <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                <input
                  id="password"
                  type="text"
                  required
                  value={formData.password}
                  onChange={handlePasswordChange}
                  placeholder="Enter secure password"
                  className={`w-full pl-10 pr-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-colors ${
                    fieldErrors.password ? 'border-red-300 bg-red-50' : 'border-gray-300'
                  }`}
                />
              </div>
              {fieldErrors.password && (
                <p className="mt-1 text-xs text-red-600">{fieldErrors.password}</p>
              )}
              <p className="mt-1 text-xs text-gray-500">
                Minimum 6 characters
              </p>
            </div>
          )}

          {/* Phone Field */}
          <div>
            <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-2">
              Phone Number
            </label>
            <div className="relative">
              <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
              <input
                id="phone"
                type="tel"
                value={formData.phone}
                onChange={handlePhoneChange}
                placeholder="254712345678"
                maxLength={12}
                className={`w-full pl-10 pr-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-colors font-mono ${
                  fieldErrors.phone ? 'border-red-300 bg-red-50' : 'border-gray-300'
                }`}
              />
            </div>
            {fieldErrors.phone && (
              <p className="mt-1 text-xs text-red-600">{fieldErrors.phone}</p>
            )}
            <p className="mt-1 text-xs text-gray-500">
              Format: 254XXXXXXXXX (12 digits total)
            </p>
          </div>

          {/* Location Field */}
          <div>
            <label htmlFor="location" className="block text-sm font-medium text-gray-700 mb-2">
              Location
            </label>
            <input
              id="location"
              type="text"
              value={formData.location}
              onChange={handleLocationChange}
              placeholder="e.g. Nairobi, Karen"
              className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-colors ${
                fieldErrors.location ? 'border-red-300 bg-red-50' : 'border-gray-300'
              }`}
            />
            {fieldErrors.location && (
              <p className="mt-1 text-xs text-red-600">{fieldErrors.location}</p>
            )}
            <p className="mt-1 text-xs text-gray-500">
              Client's physical location (optional)
            </p>
          </div>

          {/* Package Field */}
          <div>
            <label htmlFor="package" className="block text-sm font-medium text-gray-700 mb-2">
              Package <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <PackageIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
              <select
                id="package"
                required
                value={formData.packageId}
                onChange={handlePackageChange}
                className={`w-full pl-10 pr-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white transition-colors ${
                  fieldErrors.packageId ? 'border-red-300 bg-red-50' : 'border-gray-300'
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
            {fieldErrors.packageId && (
              <p className="mt-1 text-xs text-red-600">{fieldErrors.packageId}</p>
            )}
             {/* Show selected package's router profile as technical detail */}
            {formData.packageId && (
              <p className="mt-1 text-xs text-gray-400">
                Router Profile: {packages.find(p => p.id === parseInt(formData.packageId))?.profileName}
              </p>
            )}
          </div>

          {/* Service Field (Read-only) */}
          {!isEditMode && (
            <div>
              <label htmlFor="service" className="block text-sm font-medium text-gray-700 mb-2">
                Service Type
              </label>
              <input
                id="service"
                type="text"
                value="PPPoE"
                readOnly
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg bg-gray-50 text-gray-600 cursor-not-allowed"
              />
              <p className="mt-1 text-xs text-gray-500">
                Default service type for all clients
              </p>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            disabled={isSubmitting}
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
          >
            {isSubmitting ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                {isEditMode ? 'Updating...' : 'Creating...'}
              </>
            ) : (
              isEditMode ? 'Update Client' : 'Create Client'
            )}
          </button>
        </div>
      </form>
    </div>
  );
}