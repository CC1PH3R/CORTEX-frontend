import { useState, useEffect } from 'react';
import { Building2, Globe, DollarSign } from 'lucide-react';
import { validateRequired, validateMinLength, validateNumber } from '@/utils/validators';
import { FormField, Input, Select } from '@/components/ui/Form';

const SUBSCRIPTION_TIER_OPTIONS = [
  { value: 'basic',      label: 'Basic'      },
  { value: 'pro',        label: 'Pro'        },
  { value: 'enterprise', label: 'Enterprise' },
];

type TenantBasicData = {
  name: string;
  displayName: string;
  subdomain: string;
  subscriptionTier: string;
  pricePerClient: number;
  hotspotCommissionPercent: number;
  referralCode: string;
};

// Step 1: Collect basic tenant information
const TenantBasicForm = ({ data, onChange }: { data: TenantBasicData; onChange: (data: TenantBasicData) => void }) => {
  const [errors, setErrors] = useState<Record<string, string>>({});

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
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data.displayName]);

  // Validate field
  const validateField = (name: string, value: string) => {
    const newErrors = { ...errors };

    switch (name) {
      case 'name': {
        const reqError = validateRequired(value, 'Tenant name');
        if (reqError) {
          newErrors.name = reqError;
        } else if (!/^[a-z0-9_-]+$/.test(value)) {
          newErrors.name = 'Only lowercase letters, numbers, hyphens, and underscores allowed';
        } else {
          delete newErrors.name;
        }
        break;
      }
      case 'displayName': {
        const error = validateRequired(value, 'Display name') || validateMinLength(value, 3, 'Display name');
        if (error) newErrors.displayName = error;
        else delete newErrors.displayName;
        break;
      }
      case 'subdomain': {
        const reqError = validateRequired(value, 'Subdomain');
        if (reqError) {
          newErrors.subdomain = reqError;
        } else if (!/^[a-z0-9-]+$/.test(value)) {
          newErrors.subdomain = 'Only lowercase letters, numbers, and hyphens allowed';
        } else {
          const lenError = validateMinLength(value, 3, 'Subdomain');
          if (lenError) newErrors.subdomain = lenError;
          else delete newErrors.subdomain;
        }
        break;
      }
      case 'pricePerClient': {
        if (!value || Number(value) <= 0) {
          newErrors.pricePerClient = 'Price must be greater than 0';
        } else {
          const numError = validateNumber(value, { positive: true });
          if (numError) newErrors.pricePerClient = numError;
          else delete newErrors.pricePerClient;
        }
        break;
      }
      case 'hotspotCommissionPercent': {
        const numError = validateNumber(value, { min: 0, max: 100 });
        if (!value && value !== '0') {
          newErrors.hotspotCommissionPercent = 'Hotspot commission is required';
        } else if (numError) {
          newErrors.hotspotCommissionPercent = numError;
        } else {
          delete newErrors.hotspotCommissionPercent;
        }
        break;
      }
      case 'referralCode': {
        if (value && !/^[a-z0-9-]+$/.test(value)) {
          newErrors.referralCode = 'Lowercase letters, numbers, and hyphens only';
        } else {
          delete newErrors.referralCode;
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

    let nextValue: string | number = value;
    if (name === 'pricePerClient' || name === 'hotspotCommissionPercent') {
      if (value.trim() === '') {
        // Keep prior value so clearing the input does not coerce commission to 0%.
        nextValue =
          name === 'hotspotCommissionPercent' ? data.hotspotCommissionPercent : data.pricePerClient;
      } else {
        const parsed = parseFloat(value);
        nextValue = Number.isFinite(parsed)
          ? parsed
          : name === 'hotspotCommissionPercent'
            ? data.hotspotCommissionPercent
            : data.pricePerClient;
      }
    }

    onChange({
      ...data,
      [name]: nextValue,
    });

    validateField(name, value);
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold text-gray-800 dark:text-slate-200">
          Basic Information
        </h2>
        <p className="text-sm text-gray-600 dark:text-slate-400">
          Enter the basic details for the new tenant
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-3">
        <FormField
          label="Tenant Name"
          required
          error={errors.name}
          helperText={!errors.name ? 'Lowercase, alphanumeric, hyphens, and underscores only' : undefined}
        >
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Building2 size={18} className="text-gray-400 dark:text-slate-500" />
            </div>
            <Input
              type="text"
              name="name"
              value={data.name}
              onChange={handleChange}
              placeholder="e.g., starlight_isp"
              hasError={!!errors.name}
              className="pl-10"
            />
          </div>
        </FormField>

        <FormField
          label="Display Name"
          required
          error={errors.displayName}
          helperText={!errors.displayName ? 'Human-readable name shown in the interface' : undefined}
        >
          <Input
            type="text"
            name="displayName"
            value={data.displayName}
            onChange={handleChange}
            placeholder="e.g., Starlight ISP Ltd"
            hasError={!!errors.displayName}
          />
        </FormField>

        <FormField
          label="Subdomain"
          required
          error={errors.subdomain}
          helperText={!errors.subdomain ? `Webhooks: ${data.subdomain || 'subdomain'}.cortexautobill.com` : undefined}
        >
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Globe size={18} className="text-gray-400 dark:text-slate-500" />
            </div>
            <Input
              type="text"
              name="subdomain"
              value={data.subdomain}
              onChange={handleChange}
              placeholder="e.g., starlight"
              hasError={!!errors.subdomain}
              className="pl-10"
            />
          </div>
        </FormField>

        <FormField label="Subscription Tier" helperText="Determines available features and limits">
          <Select
            name="subscriptionTier"
            value={data.subscriptionTier}
            onChange={handleChange}
            options={SUBSCRIPTION_TIER_OPTIONS}
            placeholder=""
          />
        </FormField>

        <FormField
          label="Price per Client (KSH)"
          required
          error={errors.pricePerClient}
          helperText={!errors.pricePerClient ? 'Monthly charge per active PPPoE client' : undefined}
        >
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <DollarSign size={18} className="text-gray-400 dark:text-slate-500" />
            </div>
            <Input
              type="number"
              name="pricePerClient"
              value={data.pricePerClient}
              onChange={handleChange}
              min="0"
              step="0.01"
              placeholder="15.00"
              hasError={!!errors.pricePerClient}
              className="pl-10"
            />
          </div>
        </FormField>

        <FormField
          label="Hotspot commission (%)"
          error={errors.hotspotCommissionPercent}
          helperText="Platform fee on hotspot STK collections (e.g. 5 = 5%)"
        >
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <DollarSign size={18} className="text-gray-400 dark:text-slate-500" />
            </div>
            <Input
              type="number"
              name="hotspotCommissionPercent"
              value={data.hotspotCommissionPercent}
              onChange={handleChange}
              min="0"
              max="100"
              step="0.1"
              placeholder="5"
              hasError={!!errors.hotspotCommissionPercent}
              className="pl-10"
            />
          </div>
        </FormField>
      </div>

      <FormField
        label="Referral code"
        error={errors.referralCode}
        helperText={!errors.referralCode ? 'Optional. The referring ISP’s subdomain.' : undefined}
      >
        <Input
          type="text"
          name="referralCode"
          value={data.referralCode}
          onChange={handleChange}
          placeholder="e.g., starlight"
          hasError={!!errors.referralCode}
        />
      </FormField>

      <div className="flex items-center gap-2 rounded-lg border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/30 px-3 py-2">
        <Building2 className="text-blue-600 dark:text-blue-400 flex-shrink-0" size={16} />
        <p className="text-sm text-blue-800 dark:text-blue-300">
          Next: admin user setup, then MikroTik, M-Pesa, and SMS integrations.
        </p>
      </div>
    </div>
  );
};

export default TenantBasicForm;
