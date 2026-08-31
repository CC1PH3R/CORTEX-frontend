import { useState } from 'react';
import { Server, Smartphone, MessageSquare, AlertCircle, Eye, EyeOff } from 'lucide-react';
import { FormField, Input, Select } from '@/components/ui/Form';
import Button from '@/components/ui/Button/Button';
import type { TenantCredentialsData } from '@/types/models';

const MPESA_ENV_OPTIONS = [
  { value: 'https://sandbox.safaricom.co.ke', label: 'Sandbox (Testing)' },
  { value: 'https://api.safaricom.co.ke',     label: 'Production' },
];

// Step 3: Configure integration credentials (all optional)
const TenantCredentialsForm = ({ data, onChange }: { data: TenantCredentialsData; onChange: (data: TenantCredentialsData) => void }) => {
  const [showSecrets, setShowSecrets] = useState({
    mpesaConsumerKey: false,
    mpesaConsumerSecret: false,
    mpesaPasskey: false,
    atApiKey: false
  });

  const toggleSecret = (field: string) => {
    setShowSecrets({ ...showSecrets, [field]: !(showSecrets as Record<string, boolean>)[field] });
  };

  const handleChange = (integration: keyof TenantCredentialsData, field: string, value: string) => {
    onChange({
      ...data,
      [integration]: {
        ...(data[integration] as unknown as Record<string, unknown>),
        [field]: value
      }
    } as TenantCredentialsData);
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold text-gray-800 dark:text-slate-200">
          Integration Credentials
        </h2>
        <p className="text-sm text-gray-600 dark:text-slate-400">
          All optional — can be configured later from tenant details
        </p>
      </div>

      <div className="space-y-3">
        {/* MikroTik — single compact row */}
        <div className="rounded-lg border border-gray-200 dark:border-slate-700 p-3">
          <div className="flex flex-col sm:flex-row sm:items-start gap-3">
            <div className="flex items-center gap-2 sm:w-56 shrink-0">
              <div className="p-1.5 bg-blue-50 dark:bg-blue-900/30 rounded-md">
                <Server size={16} className="text-blue-600" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-gray-800 dark:text-slate-200">MikroTik Router</h3>
                <p className="text-xs text-gray-500 dark:text-slate-400">Connect to tenant's router</p>
              </div>
            </div>
            <FormField label="Router ID" helperText="ID of the router configured in the system" className="flex-1">
              <Input
                name="routerId"
                value={data.mikrotik.routerId}
                onChange={(e) => handleChange('mikrotik', 'routerId', e.target.value)}
                placeholder="e.g., starlight"
              />
            </FormField>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
          {/* M-Pesa */}
          <div className="rounded-lg border border-gray-200 dark:border-slate-700 p-3 lg:col-span-2">
            <div className="flex items-center gap-2 mb-3">
              <div className="p-1.5 bg-green-50 dark:bg-green-900/30 rounded-md">
                <Smartphone size={16} className="text-green-600" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-gray-800 dark:text-slate-200">M-Pesa Payment Gateway</h3>
                <p className="text-xs text-gray-500 dark:text-slate-400">Enable M-Pesa payments for clients</p>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <FormField label="Environment">
                <Select
                  name="env"
                  value={data.mpesa.env}
                  onChange={(e) => handleChange('mpesa', 'env', e.target.value)}
                  options={MPESA_ENV_OPTIONS}
                  placeholder=""
                />
              </FormField>
              <FormField label="Business Shortcode" helperText="Till / paybill number">
                <Input
                  name="shortcode"
                  value={data.mpesa.shortcode}
                  onChange={(e) => handleChange('mpesa', 'shortcode', e.target.value)}
                  placeholder="e.g., 174379"
                />
              </FormField>
              <FormField label="Consumer Key">
                <div className="relative">
                  <Input
                    type={showSecrets.mpesaConsumerKey ? 'text' : 'password'}
                    value={data.mpesa.consumerKey}
                    onChange={(e) => handleChange('mpesa', 'consumerKey', e.target.value)}
                    placeholder="Enter consumer key"
                    className="pr-10"
                  />
                  <Button
                    variant="ghost"
                    size="xs"
                    onClick={() => toggleSecret('mpesaConsumerKey')}
                    className="absolute inset-y-0 right-0 px-3"
                    aria-label="Toggle visibility"
                  >
                    {showSecrets.mpesaConsumerKey ? <EyeOff size={18} /> : <Eye size={18} />}
                  </Button>
                </div>
              </FormField>
              <FormField label="Consumer Secret">
                <div className="relative">
                  <Input
                    type={showSecrets.mpesaConsumerSecret ? 'text' : 'password'}
                    value={data.mpesa.consumerSecret}
                    onChange={(e) => handleChange('mpesa', 'consumerSecret', e.target.value)}
                    placeholder="Enter consumer secret"
                    className="pr-10"
                  />
                  <Button
                    variant="ghost"
                    size="xs"
                    onClick={() => toggleSecret('mpesaConsumerSecret')}
                    className="absolute inset-y-0 right-0 px-3"
                    aria-label="Toggle visibility"
                  >
                    {showSecrets.mpesaConsumerSecret ? <EyeOff size={18} /> : <Eye size={18} />}
                  </Button>
                </div>
              </FormField>
              <FormField
                label="Lipa Na M-Pesa Passkey"
                helperText="Optional for PPPoE C2B. Required for hotspot STK Push."
                className="sm:col-span-2"
              >
                <div className="relative">
                  <Input
                    type={showSecrets.mpesaPasskey ? 'text' : 'password'}
                    value={data.mpesa.passkey || ''}
                    onChange={(e) => handleChange('mpesa', 'passkey', e.target.value)}
                    placeholder="Enter Lipa Na M-Pesa Online passkey"
                    className="pr-10"
                    autoComplete="new-password"
                  />
                  <Button
                    variant="ghost"
                    size="xs"
                    onClick={() => toggleSecret('mpesaPasskey')}
                    className="absolute inset-y-0 right-0 px-3"
                    aria-label="Toggle visibility"
                  >
                    {showSecrets.mpesaPasskey ? <EyeOff size={18} /> : <Eye size={18} />}
                  </Button>
                </div>
              </FormField>
            </div>
          </div>

          {/* Africa's Talking */}
          <div className="rounded-lg border border-gray-200 dark:border-slate-700 p-3">
            <div className="flex items-center gap-2 mb-3">
              <div className="p-1.5 bg-purple-50 dark:bg-purple-900/30 rounded-md">
                <MessageSquare size={16} className="text-purple-600" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-gray-800 dark:text-slate-200">Africa's Talking SMS</h3>
                <p className="text-xs text-gray-500 dark:text-slate-400">SMS notifications for clients</p>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-3">
              <FormField label="API Key">
                <div className="relative">
                  <Input
                    type={showSecrets.atApiKey ? 'text' : 'password'}
                    value={data.africastalking.apiKey}
                    onChange={(e) => handleChange('africastalking', 'apiKey', e.target.value)}
                    placeholder="Enter API key"
                    className="pr-10"
                  />
                  <Button
                    variant="ghost"
                    size="xs"
                    onClick={() => toggleSecret('atApiKey')}
                    className="absolute inset-y-0 right-0 px-3"
                    aria-label="Toggle visibility"
                  >
                    {showSecrets.atApiKey ? <EyeOff size={18} /> : <Eye size={18} />}
                  </Button>
                </div>
              </FormField>
              <FormField label="Username">
                <Input
                  name="username"
                  value={data.africastalking.username}
                  onChange={(e) => handleChange('africastalking', 'username', e.target.value)}
                  placeholder="e.g., sandbox"
                />
              </FormField>
              <FormField label="Sender ID" helperText="Appears as sender (11 chars max)">
                <Input
                  name="senderId"
                  value={data.africastalking.senderId}
                  onChange={(e) => handleChange('africastalking', 'senderId', e.target.value)}
                  placeholder="e.g., CORTEX"
                />
              </FormField>
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 rounded-lg border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 px-3 py-2">
        <AlertCircle className="text-amber-600 dark:text-amber-400 flex-shrink-0" size={16} />
        <p className="text-sm text-amber-800 dark:text-amber-300">
          Skip any integration and configure it later from the tenant details page.
        </p>
      </div>
    </div>
  );
};

export default TenantCredentialsForm;
