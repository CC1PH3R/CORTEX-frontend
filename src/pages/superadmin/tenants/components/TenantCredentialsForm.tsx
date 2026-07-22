import { useState } from 'react';
import { Server, Smartphone, MessageSquare, AlertCircle, Eye, EyeOff } from 'lucide-react';
import { Card, CardBody } from '@/components/ui/Card';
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
    <div className="space-y-8">
      <div>
        <h2 className="text-lg font-semibold text-gray-800 dark:text-slate-200 mb-2">
          Integration Credentials
        </h2>
        <p className="text-sm text-gray-600 dark:text-slate-400">
          Configure third-party integrations (all optional - can be set up later)
        </p>
      </div>

      {/* MikroTik Section */}
      <Card>
        <CardBody>
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-blue-50 rounded-lg">
            <Server size={24} className="text-blue-600" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-gray-800 dark:text-slate-200">MikroTik Router</h3>
            <p className="text-sm text-gray-600 dark:text-slate-400">Connect to tenant's MikroTik router</p>
          </div>
        </div>

          <FormField label="Router ID" helperText="ID of the router configured in the system">
            <Input
              name="routerId"
              value={data.mikrotik.routerId}
              onChange={(e) => handleChange('mikrotik', 'routerId', e.target.value)}
              placeholder="e.g., starlight"
            />
          </FormField>
        </CardBody>
      </Card>

      {/* M-Pesa Section */}
      <Card>
        <CardBody>
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-green-50 rounded-lg">
            <Smartphone size={24} className="text-green-600" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-gray-800 dark:text-slate-200">M-Pesa Payment Gateway</h3>
            <p className="text-sm text-gray-600 dark:text-slate-400">Enable M-Pesa payments for clients</p>
          </div>
        </div>

        <div className="space-y-4">
            <FormField label="Environment">
              <Select
                name="env"
                value={data.mpesa.env}
                onChange={(e) => handleChange('mpesa', 'env', e.target.value)}
                options={MPESA_ENV_OPTIONS}
                placeholder=""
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

            <FormField label="Business Shortcode" helperText="Your M-Pesa till/paybill number">
              <Input
                name="shortcode"
                value={data.mpesa.shortcode}
                onChange={(e) => handleChange('mpesa', 'shortcode', e.target.value)}
                placeholder="e.g., 174379"
              />
            </FormField>

            <FormField
              label="Lipa Na M-Pesa Passkey"
              helperText="Optional for PPPoE C2B. Required later for hotspot STK Push."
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
        </CardBody>
      </Card>

      {/* Africa's Talking Section */}
      <Card>
        <CardBody>
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-purple-50 rounded-lg">
            <MessageSquare size={24} className="text-purple-600" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-gray-800 dark:text-slate-200">Africa's Talking SMS</h3>
            <p className="text-sm text-gray-600 dark:text-slate-400">Enable SMS notifications for clients</p>
          </div>
        </div>

        <div className="space-y-4">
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

            <FormField label="Sender ID" helperText="The name that appears as sender (11 characters max)">
              <Input
                name="senderId"
                value={data.africastalking.senderId}
                onChange={(e) => handleChange('africastalking', 'senderId', e.target.value)}
                placeholder="e.g., CORTEX"
              />
            </FormField>
        </div>
        </CardBody>
      </Card>

      {/* Info Box */}
      <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
        <div className="flex gap-3">
          <AlertCircle className="text-amber-600 flex-shrink-0" size={20} />
          <div>
            <p className="text-sm font-medium text-amber-800">Optional Configuration</p>
            <p className="text-sm text-amber-700 mt-1">
              All credentials are optional and can be configured later from the tenant details page.
              You can skip this step and set up integrations when the tenant is ready.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TenantCredentialsForm;
