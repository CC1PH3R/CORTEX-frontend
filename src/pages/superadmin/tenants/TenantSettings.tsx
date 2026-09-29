import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Save, Eye, EyeOff, AlertCircle, TestTube, CheckCircle, XCircle, RefreshCw, Server, Smartphone, MessageSquare } from 'lucide-react';

import { tenantService } from '@/services/superadmin';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import useToast from '@/hooks/useToast';
import { Card, CardHeader, CardBody } from '@/components/ui/Card';
import Button from '@/components/ui/Button/Button';
import { FormField, Input, Select } from '@/components/ui/Form';
import TierPanel from './components/TierPanel';
import TenantReferralPanel from './components/TenantReferralPanel';
import type { MikrotikCredentials } from '@/types/models';
import { useTenantCredentialsQuery, useTenantDetailQuery } from '@/hooks/queries/useTenants';
import { queryKeys } from '@/hooks/queries/queryKeys';

const MPESA_ENV_OPTIONS = [
  { value: 'https://sandbox.safaricom.co.ke', label: 'Sandbox (Testing)' },
  { value: 'https://api.safaricom.co.ke',     label: 'Production' },
];

// Manage tenant integration credentials and configurations
const TenantSettings = () => {
  const { tenantId } = useParams() as { tenantId: string };
  const navigate = useNavigate();
  const toast = useToast();
  const queryClient = useQueryClient();
  const numericTenantId = parseInt(tenantId, 10);

  const tenantQuery = useTenantDetailQuery(numericTenantId);
  const credentialsQuery = useTenantCredentialsQuery(numericTenantId);

  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState<Record<string, boolean>>({});
  const tenant = (tenantQuery.data as {
    displayName?: string;
    name?: string;
    subscriptionTier?: string;
    pricePerClient?: number;
  } | null) ?? null;

  const [showSecrets, setShowSecrets] = useState({
    mpesaConsumerKey: false,
    mpesaConsumerSecret: false,
    mpesaPasskey: false,
    atApiKey: false
  });

  const [credentialsData, setCredentialsData] = useState({
    mikrotik: { routerId: '' },
    mpesa: {
      env: 'https://sandbox.safaricom.co.ke',
      consumerKey: '',
      consumerSecret: '',
      shortcode: '',
      passkey: ''
    },
    africastalking: {
      apiKey: '',
      username: '',
      senderId: ''
    }
  });

const [testResults, setTestResults] = useState<Record<string, { success: boolean; message?: string } | null>>({
    mikrotik: null,
    mpesa: null,
    africastalking: null
  });

  /** Skip overwriting form state from live credential invalidation while editing. */
  const credentialsDirtyRef = useRef(false);

  useEffect(() => {
    credentialsDirtyRef.current = false;
  }, [tenantId]);

  useEffect(() => {
    if (tenantQuery.isError) {
      toast.error((tenantQuery.error as Error)?.message || 'Failed to load tenant');
      navigate('/superadmin/tenants');
    }
  }, [tenantQuery.isError, tenantQuery.error, navigate, toast]);

  useEffect(() => {
    if (credentialsDirtyRef.current) return;
    const data = credentialsQuery.data as {
      mikrotik?: { routerId: string };
      mpesa?: {
        env: string;
        consumerKey: string;
        consumerSecret: string;
        shortcode: string;
        passkey?: string;
      };
      africastalking?: { apiKey: string; username: string; senderId: string };
      stkReady?: boolean;
    } | null | undefined;
    if (!data) return;
    setCredentialsData({
      mikrotik: data.mikrotik || { routerId: '' },
      mpesa: {
        env: data.mpesa?.env || 'https://sandbox.safaricom.co.ke',
        consumerKey: data.mpesa?.consumerKey || '',
        consumerSecret: data.mpesa?.consumerSecret || '',
        shortcode: data.mpesa?.shortcode || '',
        passkey: data.mpesa?.passkey || ''
      },
      africastalking: data.africastalking || {
        apiKey: '',
        username: '',
        senderId: ''
      }
    });
  }, [credentialsQuery.data]);

  const invalidateTenantSettings = () => {
    void queryClient.invalidateQueries({ queryKey: queryKeys.tenants.detail(numericTenantId) });
    void queryClient.invalidateQueries({ queryKey: queryKeys.tenants.credentials(numericTenantId) });
  };

  
  // Toggle secret visibility
  const toggleSecret = (field: string) => {
    setShowSecrets({ ...showSecrets, [field]: !(showSecrets as Record<string, boolean>)[field] });
  };

   // Handle credential change
  const handleChange = (integration: string, field: string, value: string) => {
    credentialsDirtyRef.current = true;
    setCredentialsData({
      ...credentialsData,
      [integration]: {
        ...(credentialsData as Record<string, Record<string, string>>)[integration],
        [field]: value
      }
    });

    // Clear test result when credentials change
    setTestResults({ ...testResults, [integration]: null });
  };

  // Save credentials
  const handleSave = async (integration: string) => {
    setSaving(true);

    try {
      let result;

      switch (integration) {
        case 'mikrotik':
          result = await tenantService.configureMikrotik(
            parseInt(tenantId),
            credentialsData.mikrotik as any
          );
          break;
        case 'mpesa':
          result = await tenantService.configureMpesa(
            parseInt(tenantId),
            credentialsData.mpesa
          );
          break;
        case 'africastalking':
          result = await tenantService.configureAfricasTalking(
            parseInt(tenantId),
            credentialsData.africastalking
          );
          break;
        default:
          throw new Error('Invalid integration');
      }

      if (result.success) {
        toast.success(`${integration} credentials saved successfully`);
        setTestResults({ ...testResults, [integration]: null });
        credentialsDirtyRef.current = false;
        invalidateTenantSettings();
      } else {
        toast.error(result.error);
      }
    } catch (error: unknown) {
      console.error(`Save ${integration} error:`, error);
      toast.error(`Failed to save ${integration} credentials`);
    } finally {
      setSaving(false);
    }
  };

  // Test connection
  const handleTest = async (integration: string) => {
    setTesting({ ...testing, [integration]: true });

    try {
      let result;

      switch (integration) {
        case 'mikrotik':
          result = await tenantService.testMikrotikConnection(parseInt(tenantId));
          break;
        case 'mpesa':
          result = await tenantService.testMpesaConnection(parseInt(tenantId));
          break;
        case 'africastalking': {
          // For SMS, we need a test phone number
          const testPhone = prompt('Enter phone number to test SMS (format: +254XXXXXXXXX):');
          if (!testPhone) return;
          result = await tenantService.testAfricasTalking(parseInt(tenantId), testPhone);
          break;
        }
        default:
          throw new Error('Invalid integration');
      }

      setTestResults({ ...testResults, [integration]: result });

      if (result.success) {
        toast.success(`${integration} connection test passed`);
      } else {
        toast.error(result.error || 'Test failed');
      }
    } catch (error: unknown) {
      console.error(`Test ${integration} error:`, error);
      const errMessage = error instanceof Error ? error.message : 'Test failed';
      setTestResults({
        ...testResults,
        [integration]: { success: false, message: errMessage }
      });
    } finally {
      setTesting({ ...testing, [integration]: false });
    }
  };

  // Register M-Pesa webhooks
  const handleRegisterMpesaWebhooks = async () => {
    setTesting({ ...testing, mpesaRegister: true });

    try {
      const result = await tenantService.registerMpesaWebhooks(parseInt(tenantId));

      if (result.success) {
        toast.success('M-Pesa webhooks registered successfully');
      } else {
        toast.error(result.error);
      }
    } catch (error: unknown) {
      console.error('Register webhooks error:', error);
      toast.error('Failed to register M-Pesa webhooks');
    } finally {
      setTesting({ ...testing, mpesaRegister: false });
    }
  };

  // Loading state
  if (tenantQuery.isLoading || credentialsQuery.isLoading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <LoadingSpinner size="lg" text="Loading settings..." />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => navigate('/superadmin/tenants')}>
            <ArrowLeft size={20} />
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-gray-800 dark:text-slate-200">
              Tenant Settings
            </h1>
            <p className="text-gray-600 dark:text-slate-400 mt-1">
              {tenant?.displayName} - Integration Credentials
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-3 flex flex-col gap-6">
          <TierPanel
            tenantId={parseInt(tenantId)}
            currentTier={tenant?.subscriptionTier ?? 'basic'}
            currentPrice={tenant?.pricePerClient ?? 15}
            onSaved={() => invalidateTenantSettings()}
          />
          <TenantReferralPanel tenantId={parseInt(tenantId)} />

          {/* MikroTik Router Settings */}
          <Card>
            <CardHeader
              title="MikroTik Router"
              subtitle="Configure router connection"
              icon={<Server size={18} className="text-blue-600 dark:text-blue-400" />}
          actions={
            testResults.mikrotik && (
              <div className="flex items-center gap-2">
                {testResults.mikrotik.success ? (
                  <CheckCircle size={20} className="text-green-600" />
                ) : (
                  <XCircle size={20} className="text-red-600" />
                )}
                <span className={`text-sm ${testResults.mikrotik.success ? 'text-green-600' : 'text-red-600'}`}>
                  {testResults.mikrotik.message}
                </span>
              </div>
            )
          }
        />
        <CardBody>
          <div className="space-y-4">
            <FormField label="Router ID" helperText="ID of the router configured in the system">
              <Input
                name="routerId"
                value={credentialsData.mikrotik.routerId}
                onChange={(e) => handleChange('mikrotik', 'routerId', e.target.value)}
                placeholder="e.g., 1"
              />
            </FormField>

            <div className="flex flex-wrap gap-3">
              <Button
                variant="success"
                onClick={() => handleSave('mikrotik')}
                loading={saving}
                disabled={!credentialsData.mikrotik.routerId}
              >
                <Save size={18} />
                Save
              </Button>
              <Button
                variant="outline"
                onClick={() => handleTest('mikrotik')}
                loading={testing.mikrotik}
                disabled={!credentialsData.mikrotik.routerId}
              >
                <TestTube size={18} />
                Test Connection
              </Button>
            </div>
          </div>
        </CardBody>
          </Card>
        </div>

        {/* M-Pesa Settings */}
        <Card className="lg:col-span-5 h-full">
          <CardHeader
            title="M-Pesa Payment Gateway"
            subtitle="C2B (PPPoE) needs key/secret/shortcode. Hotspot STK also needs the Lipa Na M-Pesa passkey."
            icon={<Smartphone size={18} className="text-green-600 dark:text-green-400" />}
          actions={
            testResults.mpesa && (
              <div className="flex items-center gap-2">
                {testResults.mpesa.success ? (
                  <CheckCircle size={20} className="text-green-600" />
                ) : (
                  <XCircle size={20} className="text-red-600" />
                )}
                <span className={`text-sm ${testResults.mpesa.success ? 'text-green-600' : 'text-red-600'}`}>
                  {testResults.mpesa.message}
                </span>
              </div>
            )
          }
        />
        <CardBody>
          <div className="space-y-4">
            {/* Environment */}
            <FormField label="Environment">
              <Select
                name="env"
                value={credentialsData.mpesa.env}
                onChange={(e) => handleChange('mpesa', 'env', e.target.value)}
                options={MPESA_ENV_OPTIONS}
                placeholder=""
              />
            </FormField>

            {/* Consumer Key */}
            <FormField label="Consumer Key">
              <div className="relative">
                <Input
                  type={showSecrets.mpesaConsumerKey ? 'text' : 'password'}
                  value={credentialsData.mpesa.consumerKey}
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

            {/* Consumer Secret */}
            <FormField label="Consumer Secret">
              <div className="relative">
                <Input
                  type={showSecrets.mpesaConsumerSecret ? 'text' : 'password'}
                  value={credentialsData.mpesa.consumerSecret}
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

            {/* Shortcode */}
            <FormField label="Business Shortcode">
              <Input
                name="shortcode"
                value={credentialsData.mpesa.shortcode}
                onChange={(e) => handleChange('mpesa', 'shortcode', e.target.value)}
                placeholder="e.g., 174379"
              />
            </FormField>

            {/* Passkey (STK) */}
            <FormField
              label="Lipa Na M-Pesa Passkey"
              helperText="Required for hotspot STK Push. Leave blank when saving to keep the current value."
            >
              <div className="relative">
                <Input
                  type={showSecrets.mpesaPasskey ? 'text' : 'password'}
                  value={credentialsData.mpesa.passkey}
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

            <div className="flex flex-wrap gap-3">
              <Button
                variant="success"
                onClick={() => handleSave('mpesa')}
                loading={saving}
                disabled={!credentialsData.mpesa.consumerKey}
              >
                <Save size={18} />
                Save
              </Button>
              <Button
                variant="outline"
                onClick={() => handleTest('mpesa')}
                loading={testing.mpesa}
                disabled={!credentialsData.mpesa.consumerKey}
              >
                <TestTube size={18} />
                Test Connection
              </Button>
              <Button
                variant="primary"
                onClick={handleRegisterMpesaWebhooks}
                loading={testing.mpesaRegister}
                disabled={!credentialsData.mpesa.consumerKey}
              >
                <RefreshCw size={18} />
                Register Webhooks
              </Button>
            </div>
          </div>
        </CardBody>
        </Card>

        {/* Sender ID / Africa's Talking Settings */}
        <Card className="lg:col-span-4 h-full">
          <CardHeader
            title="Sender ID Configs"
            subtitle="Configure SMS via Africa's Talking"
            icon={<MessageSquare size={18} className="text-purple-600 dark:text-purple-400" />}
          actions={
            testResults.africastalking && (
              <div className="flex items-center gap-2">
                {testResults.africastalking.success ? (
                  <CheckCircle size={20} className="text-green-600" />
                ) : (
                  <XCircle size={20} className="text-red-600" />
                )}
                <span className={`text-sm ${testResults.africastalking.success ? 'text-green-600' : 'text-red-600'}`}>
                  {testResults.africastalking.message}
                </span>
              </div>
            )
          }
        />
        <CardBody>
          <div className="space-y-4">
            {/* API Key */}
            <FormField label="API Key">
              <div className="relative">
                <Input
                  type={showSecrets.atApiKey ? 'text' : 'password'}
                  value={credentialsData.africastalking.apiKey}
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

            {/* Username */}
            <FormField label="Username">
              <Input
                name="username"
                value={credentialsData.africastalking.username}
                onChange={(e) => handleChange('africastalking', 'username', e.target.value)}
                placeholder="e.g., sandbox"
              />
            </FormField>

            {/* Sender ID */}
            <FormField label="Sender ID" helperText="The name that appears as sender (11 characters max)">
              <Input
                name="senderId"
                value={credentialsData.africastalking.senderId}
                onChange={(e) => handleChange('africastalking', 'senderId', e.target.value)}
                placeholder="e.g., CORTEX"
              />
            </FormField>

            <div className="flex flex-wrap gap-3">
              <Button
                variant="success"
                onClick={() => handleSave('africastalking')}
                loading={saving}
                disabled={!credentialsData.africastalking.apiKey}
              >
                <Save size={18} />
                Save
              </Button>
              <Button
                variant="outline"
                onClick={() => handleTest('africastalking')}
                loading={testing.africastalking}
                disabled={!credentialsData.africastalking.apiKey}
              >
                <TestTube size={18} />
                Send Test SMS
              </Button>
            </div>
          </div>
        </CardBody>
        </Card>
      </div>

      {/* Security Notice */}
      <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700 rounded-lg p-4">
        <div className="flex gap-3">
          <AlertCircle className="text-amber-600 dark:text-amber-400 flex-shrink-0" size={20} />
          <div>
            <p className="text-sm font-medium text-amber-900 dark:text-amber-300">Security Notice</p>
            <p className="text-sm text-amber-800 dark:text-amber-200 mt-1">
              All credentials are encrypted at rest. Always test connections after updating credentials
              to ensure they work correctly.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TenantSettings;
