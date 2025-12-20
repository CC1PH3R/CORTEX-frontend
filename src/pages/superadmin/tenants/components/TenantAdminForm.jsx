import { useState } from 'react';
import { User, Mail, Lock, Eye, EyeOff, AlertCircle, CheckCircle } from 'lucide-react';

// Step 2: Create admin user for the tenant
const TenantAdminForm = ({ data, onChange }) => {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState({});

  // Password strength indicator
  const getPasswordStrength = (password) => {
    if (!password) return { strength: 0, label: '', color: '' };

    let strength = 0;
    if (password.length >= 8) strength++;
    if (password.length >= 12) strength++;
    if (/[a-z]/.test(password) && /[A-Z]/.test(password)) strength++;
    if (/\d/.test(password)) strength++;
    if (/[^a-zA-Z\d]/.test(password)) strength++;

    if (strength <= 2) {
      return { strength, label: 'Weak', color: 'bg-red-500' };
    } else if (strength <= 3) {
      return { strength, label: 'Fair', color: 'bg-yellow-500' };
    } else if (strength <= 4) {
      return { strength, label: 'Good', color: 'bg-blue-500' };
    } else {
      return { strength, label: 'Strong', color: 'bg-green-500' };
    }
  };

  // Validate field
  const validateField = (name, value) => {
    const newErrors = { ...errors };

    switch (name) {
      case 'adminUsername':
        if (!value) {
          newErrors.adminUsername = 'Username is required';
        } else if (value.length < 3) {
          newErrors.adminUsername = 'Username must be at least 3 characters';
        } else {
          delete newErrors.adminUsername;
        }
        break;

      case 'adminEmail':
        if (!value) {
          newErrors.adminEmail = 'Email is required';
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
          newErrors.adminEmail = 'Invalid email format';
        } else {
          delete newErrors.adminEmail;
        }
        break;

      case 'adminPassword':
        if (!value) {
          newErrors.adminPassword = 'Password is required';
        } else if (value.length < 8) {
          newErrors.adminPassword = 'Password must be at least 8 characters';
        } else {
          delete newErrors.adminPassword;
        }

        // Check confirm password match
        if (data.confirmPassword && value !== data.confirmPassword) {
          newErrors.confirmPassword = 'Passwords do not match';
        } else if (data.confirmPassword) {
          delete newErrors.confirmPassword;
        }
        break;

      case 'confirmPassword':
        if (!value) {
          newErrors.confirmPassword = 'Please confirm your password';
        } else if (value !== data.adminPassword) {
          newErrors.confirmPassword = 'Passwords do not match';
        } else {
          delete newErrors.confirmPassword;
        }
        break;

      default:
        break;
    }

    setErrors(newErrors);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    onChange({ ...data, [name]: value });
    validateField(name, value);
  };

  const passwordStrength = getPasswordStrength(data.adminPassword);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-gray-800 mb-2">
          Admin User Setup
        </h2>
        <p className="text-sm text-gray-600">
          Create the first administrator account for this tenant
        </p>
      </div>

      {/* Username */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Username <span className="text-red-500">*</span>
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <User size={18} className="text-gray-400" />
          </div>
          <input
            type="text"
            name="adminUsername"
            value={data.adminUsername}
            onChange={handleChange}
            placeholder="e.g., admin"
            className={`block w-full pl-10 pr-3 py-2 border ${
              errors.adminUsername ? 'border-red-500' : 'border-gray-300'
            } rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500`}
          />
        </div>
        {errors.adminUsername && (
          <p className="mt-1 text-sm text-red-500 flex items-center gap-1">
            <AlertCircle size={14} />
            {errors.adminUsername}
          </p>
        )}
      </div>

      {/* Email */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Email <span className="text-red-500">*</span>
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Mail size={18} className="text-gray-400" />
          </div>
          <input
            type="email"
            name="adminEmail"
            value={data.adminEmail}
            onChange={handleChange}
            placeholder="admin@example.com"
            className={`block w-full pl-10 pr-3 py-2 border ${
              errors.adminEmail ? 'border-red-500' : 'border-gray-300'
            } rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500`}
          />
        </div>
        {errors.adminEmail && (
          <p className="mt-1 text-sm text-red-500 flex items-center gap-1">
            <AlertCircle size={14} />
            {errors.adminEmail}
          </p>
        )}
      </div>

      {/* Password */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Password <span className="text-red-500">*</span>
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Lock size={18} className="text-gray-400" />
          </div>
          <input
            type={showPassword ? 'text' : 'password'}
            name="adminPassword"
            value={data.adminPassword}
            onChange={handleChange}
            placeholder="Enter password"
            className={`block w-full pl-10 pr-10 py-2 border ${
              errors.adminPassword ? 'border-red-500' : 'border-gray-300'
            } rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500`}
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
        {errors.adminPassword && (
          <p className="mt-1 text-sm text-red-500 flex items-center gap-1">
            <AlertCircle size={14} />
            {errors.adminPassword}
          </p>
        )}

        {/* Password Strength */}
        {data.adminPassword && (
          <div className="mt-2">
            <div className="flex items-center gap-2 mb-1">
              <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className={`h-full ${passwordStrength.color} transition-all`}
                  style={{ width: `${(passwordStrength.strength / 5) * 100}%` }}
                />
              </div>
              <span className="text-xs font-medium text-gray-600">
                {passwordStrength.label}
              </span>
            </div>
            <p className="text-xs text-gray-500">
              Use at least 8 characters with uppercase, lowercase, numbers, and symbols
            </p>
          </div>
        )}
      </div>

      {/* Confirm Password */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Confirm Password <span className="text-red-500">*</span>
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Lock size={18} className="text-gray-400" />
          </div>
          <input
            type={showConfirmPassword ? 'text' : 'password'}
            name="confirmPassword"
            value={data.confirmPassword}
            onChange={handleChange}
            placeholder="Confirm password"
            className={`block w-full pl-10 pr-10 py-2 border ${
              errors.confirmPassword ? 'border-red-500' : 
              data.confirmPassword && !errors.confirmPassword ? 'border-green-500' : 
              'border-gray-300'
            } rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500`}
          />
          <button
            type="button"
            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
          >
            {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
        {errors.confirmPassword && (
          <p className="mt-1 text-sm text-red-500 flex items-center gap-1">
            <AlertCircle size={14} />
            {errors.confirmPassword}
          </p>
        )}
        {data.confirmPassword && !errors.confirmPassword && data.adminPassword && (
          <p className="mt-1 text-sm text-green-600 flex items-center gap-1">
            <CheckCircle size={14} />
            Passwords match
          </p>
        )}
      </div>

      {/* Info Box */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex gap-3">
          <AlertCircle className="text-blue-600 flex-shrink-0" size={20} />
          <div>
            <p className="text-sm font-medium text-blue-800">Account Security</p>
            <p className="text-sm text-blue-700 mt-1">
              This admin user will have full access to manage the tenant's ISP operations.
              Ensure you use a strong password and share credentials securely.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TenantAdminForm;