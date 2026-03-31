import { useState } from 'react';
import { User, Mail, Lock, Eye, EyeOff, AlertCircle, CheckCircle } from 'lucide-react';
import { validateEmail, validateUsername, validatePassword, validateMatch } from '../../../../utils/validators';
import { FormField, Input } from '../../../../components/ui/Form';
import Button from '../../../../components/ui/Button/Button';

type TenantAdminData = {
  adminUsername: string;
  adminEmail: string;
  adminPassword: string;
  confirmPassword: string;
};

// Step 2: Create admin user for the tenant
const TenantAdminForm = ({ data, onChange }: { data: TenantAdminData; onChange: (data: TenantAdminData) => void }) => {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Password strength indicator
  const getPasswordStrength = (password: string) => {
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
  const validateField = (name: string, value: string) => {
    const newErrors = { ...errors };

    switch (name) {
      case 'adminUsername': {
        const error = validateUsername(value);
        if (error) newErrors.adminUsername = error;
        else delete newErrors.adminUsername;
        break;
      }
      case 'adminEmail': {
        const error = validateEmail(value);
        if (error) newErrors.adminEmail = error;
        else delete newErrors.adminEmail;
        break;
      }
      case 'adminPassword': {
        const error = validatePassword(value, { minLength: 8 });
        if (error) newErrors.adminPassword = error;
        else delete newErrors.adminPassword;

        // Cross-field: re-validate confirmPassword
        if (data.confirmPassword) {
          const matchError = validateMatch(value, data.confirmPassword, 'Passwords');
          if (matchError) newErrors.confirmPassword = matchError;
          else delete newErrors.confirmPassword;
        }
        break;
      }
      case 'confirmPassword': {
        if (!value) {
          newErrors.confirmPassword = 'Please confirm your password';
        } else {
          const matchError = validateMatch(data.adminPassword, value, 'Passwords');
          if (matchError) newErrors.confirmPassword = matchError;
          else delete newErrors.confirmPassword;
        }
        break;
      }
      default:
        break;
    }

    setErrors(newErrors);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    onChange({ ...data, [name]: value });
    validateField(name, value);
  };

  const passwordStrength = getPasswordStrength(data.adminPassword);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-gray-800 dark:text-slate-200 mb-2">
          Admin User Setup
        </h2>
        <p className="text-sm text-gray-600 dark:text-slate-400">
          Create the first administrator account for this tenant
        </p>
      </div>

      {/* Username */}
      <FormField label="Username" required error={errors.adminUsername}>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <User size={18} className="text-gray-400 dark:text-slate-500" />
          </div>
          <Input
            type="text"
            name="adminUsername"
            value={data.adminUsername}
            onChange={handleChange}
            placeholder="e.g., admin"
            hasError={!!errors.adminUsername}
            className="pl-10"
          />
        </div>
      </FormField>

      {/* Email */}
      <FormField label="Email" required error={errors.adminEmail}>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Mail size={18} className="text-gray-400 dark:text-slate-500" />
          </div>
          <Input
            type="email"
            name="adminEmail"
            value={data.adminEmail}
            onChange={handleChange}
            placeholder="admin@example.com"
            hasError={!!errors.adminEmail}
            className="pl-10"
          />
        </div>
      </FormField>

      {/* Password */}
      <FormField label="Password" required error={errors.adminPassword}>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Lock size={18} className="text-gray-400 dark:text-slate-500" />
          </div>
          <Input
            type={showPassword ? 'text' : 'password'}
            name="adminPassword"
            value={data.adminPassword}
            onChange={handleChange}
            placeholder="Enter password"
            hasError={!!errors.adminPassword}
            className="pl-10 pr-10"
          />
          <Button
            variant="ghost"
            size="xs"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute inset-y-0 right-0 px-3"
            aria-label="Toggle password visibility"
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </Button>
        </div>

        {/* Password Strength */}
        {data.adminPassword && (
          <div className="mt-2">
            <div className="flex items-center gap-2 mb-1">
              <div className="flex-1 h-2 bg-gray-200 dark:bg-slate-600 rounded-full overflow-hidden">
                <div
                  className={`h-full ${passwordStrength.color} transition-all`}
                  style={{ width: `${(passwordStrength.strength / 5) * 100}%` }}
                />
              </div>
              <span className="text-xs font-medium text-gray-600 dark:text-slate-400">
                {passwordStrength.label}
              </span>
            </div>
            <p className="text-xs text-gray-500 dark:text-slate-400">
              Use at least 8 characters with uppercase, lowercase, numbers, and symbols
            </p>
          </div>
        )}
      </FormField>

      {/* Confirm Password */}
      <FormField
        label="Confirm Password"
        required
        error={errors.confirmPassword}
      >
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Lock size={18} className="text-gray-400 dark:text-slate-500" />
          </div>
          <Input
            type={showConfirmPassword ? 'text' : 'password'}
            name="confirmPassword"
            value={data.confirmPassword}
            onChange={handleChange}
            placeholder="Confirm password"
            hasError={!!errors.confirmPassword}
            className={`pl-10 pr-10 ${
              data.confirmPassword && !errors.confirmPassword ? 'border-green-500' : ''
            }`}
          />
          <Button
            variant="ghost"
            size="xs"
            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            className="absolute inset-y-0 right-0 px-3"
            aria-label="Toggle confirmation visibility"
          >
            {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </Button>
        </div>
        {data.confirmPassword && !errors.confirmPassword && data.adminPassword && (
          <p className="mt-1 text-sm text-green-600 flex items-center gap-1">
            <CheckCircle size={14} />
            Passwords match
          </p>
        )}
      </FormField>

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
