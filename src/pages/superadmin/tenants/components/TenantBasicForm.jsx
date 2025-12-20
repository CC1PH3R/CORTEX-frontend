import { useState, useEffect } from 'react';
import { Building2, Globe, DollarSign, AlertCircle } from 'lucide-react';

// Step 1: Collect basic tenant information
const TenantBasicForm = ({ data, onChange }) => {
  const [errors, setErrors] = useState({});

  // Auto-generate subdomain from display name
  useEffect(() => {
    if (data.displayName && !data.subdomain) {
      const generated = data.displayName
        .toLowerCase()
        .replace(/[^a-z0-9-]/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '');
      
      onChange({ ...data, subdomain: generated });
    }
  }, [data.displayName]);

  // Validate field
  const validateField = (name, value) => {
    const newErrors = { ...errors };

    switch (name) {
      case 'name':
        if (!value) {
          newErrors.name = 'Tenant name is required';
        } else if (!/^[a-z0-9_-]+$/.test(value)) {
          newErrors.name = 'Only lowercase letters, numbers, hyphens, and underscores allowed';
        } else {
          delete newErrors.name;
        }
        break;

      case 'displayName':
        if (!value) {
          newErrors.displayName = 'Display name is required';
        } else if (value.length < 3) {
          newErrors.displayName = 'Display name must be at least 3 characters';
        } else {
          delete newErrors.displayName;
        }
        break;

      case 'subdomain':
        if (!value) {
          newErrors.subdomain = 'Subdomain is required';
        } else if (!/^[a-z0-9-]+$/.test(value)) {
          newErrors.subdomain = 'Only lowercase letters, numbers, and hyphens allowed';
        } else if (value.length < 3) {
          newErrors.subdomain = 'Subdomain must be at least 3 characters';
        } else {
          delete newErrors.subdomain;
        }
        break;

      case 'pricePerClient':
        if (!value || value <= 0) {
          newErrors.pricePerClient = 'Price must be greater than 0';
        } else {
          delete newErrors.pricePerClient;
        }
        break;

      default:
        break;
    }

    setErrors(newErrors);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    onChange({
      ...data,
      [name]: name === 'pricePerClient' ? parseFloat(value) || 0 : value
    });

    validateField(name, value);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-gray-800 mb-2">
          Basic Information
        </h2>
        <p className="text-sm text-gray-600">
          Enter the basic details for the new tenant
        </p>
      </div>

      {/* Tenant Name */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Tenant Name <span className="text-red-500">*</span>
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Building2 size={18} className="text-gray-400" />
          </div>
          <input
            type="text"
            name="name"
            value={data.name}
            onChange={handleChange}
            placeholder="e.g., starlight_isp"
            className={`block w-full pl-10 pr-3 py-2 border ${
              errors.name ? 'border-red-500' : 'border-gray-300'
            } rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500`}
          />
        </div>
        {errors.name && (
          <p className="mt-1 text-sm text-red-500 flex items-center gap-1">
            <AlertCircle size={14} />
            {errors.name}
          </p>
        )}
        <p className="mt-1 text-xs text-gray-500">
          Unique identifier (lowercase, alphanumeric, hyphens, underscores only)
        </p>
      </div>

      {/* Display Name */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Display Name <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          name="displayName"
          value={data.displayName}
          onChange={handleChange}
          placeholder="e.g., Starlight ISP Ltd"
          className={`block w-full px-3 py-2 border ${
            errors.displayName ? 'border-red-500' : 'border-gray-300'
          } rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500`}
        />
        {errors.displayName && (
          <p className="mt-1 text-sm text-red-500 flex items-center gap-1">
            <AlertCircle size={14} />
            {errors.displayName}
          </p>
        )}
        <p className="mt-1 text-xs text-gray-500">
          Human-readable name shown in the interface
        </p>
      </div>

      {/* Subdomain */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Subdomain <span className="text-red-500">*</span>
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Globe size={18} className="text-gray-400" />
          </div>
          <input
            type="text"
            name="subdomain"
            value={data.subdomain}
            onChange={handleChange}
            placeholder="e.g., starlight"
            className={`block w-full pl-10 pr-3 py-2 border ${
              errors.subdomain ? 'border-red-500' : 'border-gray-300'
            } rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500`}
          />
        </div>
        {errors.subdomain && (
          <p className="mt-1 text-sm text-red-500 flex items-center gap-1">
            <AlertCircle size={14} />
            {errors.subdomain}
          </p>
        )}
        <p className="mt-1 text-xs text-gray-500">
          Will be used for webhooks: {data.subdomain || 'subdomain'}.cortexautobill.com
        </p>
      </div>

      {/* Subscription Tier */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Subscription Tier
        </label>
        <select
          name="subscriptionTier"
          value={data.subscriptionTier}
          onChange={handleChange}
          className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
        >
          <option value="basic">Basic</option>
          <option value="pro">Pro</option>
          <option value="enterprise">Enterprise</option>
        </select>
        <p className="mt-1 text-xs text-gray-500">
          Determines available features and limits
        </p>
      </div>

      {/* Price Per Client */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Price per Client (KES) <span className="text-red-500">*</span>
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <DollarSign size={18} className="text-gray-400" />
          </div>
          <input
            type="number"
            name="pricePerClient"
            value={data.pricePerClient}
            onChange={handleChange}
            min="0"
            step="0.01"
            placeholder="15.00"
            className={`block w-full pl-10 pr-3 py-2 border ${
              errors.pricePerClient ? 'border-red-500' : 'border-gray-300'
            } rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500`}
          />
        </div>
        {errors.pricePerClient && (
          <p className="mt-1 text-sm text-red-500 flex items-center gap-1">
            <AlertCircle size={14} />
            {errors.pricePerClient}
          </p>
        )}
        <p className="mt-1 text-xs text-gray-500">
          Monthly charge per active client (what tenant pays you)
        </p>
      </div>

      {/* Info Box */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex gap-3">
          <AlertCircle className="text-blue-600 flex-shrink-0" size={20} />
          <div>
            <p className="text-sm font-medium text-blue-800">Next Steps</p>
            <p className="text-sm text-blue-700 mt-1">
              After creating the tenant, you'll set up their admin user and configure
              integrations (MikroTik, M-Pesa, SMS).
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TenantBasicForm;