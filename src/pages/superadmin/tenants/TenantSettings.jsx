import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft, Server, Smartphone, MessageSquare, Save, Loader2, Eye, EyeOff, AlertCircle, TestTube, CheckCircle, XCircle, RefreshCw } from 'lucide-react';

import { tenantService } from '../../../services/superadmin';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';

// Manage tenant integration credentials and configurations
const TenantSettings = () => {
  const { tenantId } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState({});
  const [tenant, setTenant] = useState(null);

  const [showSecrets, setShowSecrets] = useState({
    mpesaConsumerKey: false,
    mpesaConsumerSecret: false,
    atApiKey: false
  });

  const [credentialsData, setCredentialsData] = useState({
    mikrotik: { routerId: '' },
    mpesa: {
      env: 'https://sandbox.safaricom.co.ke',
      consumerKey: '',
      consumerSecret: '',
      shortcode: ''
    },
    africastalking: {
      apiKey: '',
      username: '',
      senderId: ''
    }
  });

  const [testResults, setTestResults] = useState({
    mikrotik: null,
    mpesa: null,
    africastalking: null
  });

  useEffect(() => {
    loadTenantSettings();
  }, [tenantId]);

  // Load tenant and credentials
  const loadTenantSettings = async () => {
    setLoading(true);

    try {
      // Load tenant info
      const tenantResult = await tenantService.getTenantById(parseInt(tenantId));
      
      if (!tenantResult.success) {
        toast.error(tenantResult.error);
        navigate('/superadmin/tenants');
        return;
      }

      setTenant(tenantResult.data);

      // Load credentials
      const credResult = await tenantService.getTenantCredentials(parseInt(tenantId));
      
      if (credResult.success && credResult.data) {
        setCredentialsData({
          mikrotik: credResult.data.mikrotik || { routerId: '' },
          mpesa: credResult.data.mpesa || {
            env: 'https://sandbox.safaricom.co.ke',
            consumerKey: '',
            consumerSecret: '',
            shortcode: ''
          },
          africastalking: credResult.data.africastalking || {
            apiKey: '',
            username: '',
            senderId: ''
          }
        });
      }
    } catch (error) {
      console.error('Load settings error:', error);
      toast.error('Failed to load tenant settings');
    } finally {
      setLoading(false);
    }
  };

  
  // Toggle secret visibility
  const toggleSecret = (field) => {
    setShowSecrets({ ...showSecrets, [field]: !showSecrets[field] });
  };

   // Handle credential change
  const handleChange = (integration, field, value) => {
    setCredentialsData({
      ...credentialsData,
      [integration]: {
        ...credentialsData[integration],
        [field]: value
      }
    });

    // Clear test result when credentials change
    setTestResults({ ...testResults, [integration]: null });
  };

  // Save credentials
  const handleSave = async (integration) => {
    setSaving(true);

    try {
      let result;

      switch (integration) {
        case 'mikrotik':
          result = await tenantService.configureMikrotik(
            parseInt(tenantId),
            credentialsData.mikrotik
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
      } else {
        toast.error(result.error);
      }
    } catch (error) {
      console.error(`Save ${integration} error:`, error);
      toast.error(`Failed to save ${integration} credentials`);
    } finally {
      setSaving(false);
    }
  };

  // Test connection
  const handleTest = async (integration) => {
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
        case 'africastalking':
          // For SMS, we need a test phone number
          const testPhone = prompt('Enter phone number to test SMS (format: +254XXXXXXXXX):');
          if (!testPhone) return;
          result = await tenantService.testAfricasTalking(parseInt(tenantId), testPhone);
          break;
        default:
          throw new Error('Invalid integration');
      }

      setTestResults({ ...testResults, [integration]: result });

      if (result.success) {
        toast.success(`${integration} connection test passed`);
      } else {
        toast.error(result.error);
      }
    } catch (error) {
      console.error(`Test ${integration} error:`, error);
      setTestResults({
        ...testResults,
        [integration]: { success: false, error: error.message }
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
    } catch (error) {
      console.error('Register webhooks error:', error);
      toast.error('Failed to register M-Pesa webhooks');
    } finally {
      setTesting({ ...testing, mpesaRegister: false });
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <LoadingSpinner size="lg" text="Loading settings..." />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate(`/superadmin/tenants/${tenantId}`)}
            className="p-2 hover:bg-gray-100 rounded-md transition-colors"
          >
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-800">
              Tenant Settings
            </h1>
            <p className="text-gray-600 mt-1">
              {tenant?.displayName} - Integration Credentials
            </p>
          </div>
        </div>

        <button
          onClick={loadTenantSettings}
          className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
        >
          <RefreshCw size={18} />
          Refresh
        </button>
      </div>

      {/* MikroTik Router Settings */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-50 rounded-lg">
              <Server size={24} className="text-blue-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-800">MikroTik Router</h3>
              <p className="text-sm text-gray-600">Configure router connection</p>
            </div>
          </div>

          {testResults.mikrotik && (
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
          )}
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Router ID
            </label>
            <input
              type="text"
              value={credentialsData.mikrotik.routerId}
              onChange={(e) => handleChange('mikrotik', 'routerId', e.target.value)}
              placeholder="e.g., 1"
              className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
            />
            <p className="mt-1 text-xs text-gray-500">
              ID of the router configured in the system
            </p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => handleSave('mikrotik')}
              disabled={saving || !credentialsData.mikrotik.routerId}
              className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {saving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
              Save
            </button>

            <button
              onClick={() => handleTest('mikrotik')}
              disabled={testing.mikrotik || !credentialsData.mikrotik.routerId}
              className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {testing.mikrotik ? <Loader2 size={18} className="animate-spin" /> : <TestTube size={18} />}
              Test Connection
            </button>
          </div>
        </div>
      </div>

      {/* M-Pesa Settings */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-green-50 rounded-lg">
              <Smartphone size={24} className="text-green-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-800">M-Pesa Payment Gateway</h3>
              <p className="text-sm text-gray-600">Configure M-Pesa integration</p>
            </div>
          </div>

          {testResults.mpesa && (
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
          )}
        </div>

        <div className="space-y-4">
          {/* Environment */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Environment
            </label>
            <select
              value={credentialsData.mpesa.env}
              onChange={(e) => handleChange('mpesa', 'env', e.target.value)}
              className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
            >
              <option value="https://sandbox.safaricom.co.ke">Sandbox (Testing)</option>
              <option value="https://api.safaricom.co.ke">Production</option>
            </select>
          </div>

          {/* Consumer Key */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Consumer Key
            </label>
            <div className="relative">
              <input
                type={showSecrets.mpesaConsumerKey ? 'text' : 'password'}
                value={credentialsData.mpesa.consumerKey}
                onChange={(e) => handleChange('mpesa', 'consumerKey', e.target.value)}
                placeholder="Enter consumer key"
                className="block w-full px-3 py-2 pr-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
              />
              <button
                type="button"
                onClick={() => toggleSecret('mpesaConsumerKey')}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
              >
                {showSecrets.mpesaConsumerKey ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {/* Consumer Secret */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Consumer Secret
            </label>
            <div className="relative">
              <input
                type={showSecrets.mpesaConsumerSecret ? 'text' : 'password'}
                value={credentialsData.mpesa.consumerSecret}
                onChange={(e) => handleChange('mpesa', 'consumerSecret', e.target.value)}
                placeholder="Enter consumer secret"
                className="block w-full px-3 py-2 pr-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
              />
              <button
                type="button"
                onClick={() => toggleSecret('mpesaConsumerSecret')}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
              >
                {showSecrets.mpesaConsumerSecret ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {/* Shortcode */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Business Shortcode
            </label>
            <input
              type="text"
              value={credentialsData.mpesa.shortcode}
              onChange={(e) => handleChange('mpesa', 'shortcode', e.target.value)}
              placeholder="e.g., 174379"
              className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
            />
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => handleSave('mpesa')}
              disabled={saving || !credentialsData.mpesa.consumerKey}
              className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {saving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
              Save
            </button>

            <button
              onClick={() => handleTest('mpesa')}
              disabled={testing.mpesa || !credentialsData.mpesa.consumerKey}
              className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {testing.mpesa ? <Loader2 size={18} className="animate-spin" /> : <TestTube size={18} />}
              Test Connection
            </button>

            <button
              onClick={handleRegisterMpesaWebhooks}
              disabled={testing.mpesaRegister || !credentialsData.mpesa.consumerKey}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {testing.mpesaRegister ? <Loader2 size={18} className="animate-spin" /> : <RefreshCw size={18} />}
              Register Webhooks
            </button>
          </div>
        </div>
      </div>

      {/* Africa's Talking Settings */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-50 rounded-lg">
              <MessageSquare size={24} className="text-purple-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-800">Africa's Talking SMS</h3>
              <p className="text-sm text-gray-600">Configure SMS notifications</p>
            </div>
          </div>

          {testResults.africastalking && (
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
          )}
        </div>

        <div className="space-y-4">
          {/* API Key */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              API Key
            </label>
            <div className="relative">
              <input
                type={showSecrets.atApiKey ? 'text' : 'password'}
                value={credentialsData.africastalking.apiKey}
                onChange={(e) => handleChange('africastalking', 'apiKey', e.target.value)}
                placeholder="Enter API key"
                className="block w-full px-3 py-2 pr-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
              />
              <button
                type="button"
                onClick={() => toggleSecret('atApiKey')}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
              >
                {showSecrets.atApiKey ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {/* Username */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Username
            </label>
            <input
              type="text"
              value={credentialsData.africastalking.username}
              onChange={(e) => handleChange('africastalking', 'username', e.target.value)}
              placeholder="e.g., sandbox"
              className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
            />
          </div>

          {/* Sender ID */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Sender ID
            </label>
            <input
              type="text"
              value={credentialsData.africastalking.senderId}
              onChange={(e) => handleChange('africastalking', 'senderId', e.target.value)}
              placeholder="e.g., CORTEX"
              className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
            />
            <p className="mt-1 text-xs text-gray-500">
              The name that appears as sender (11 characters max)
            </p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => handleSave('africastalking')}
              disabled={saving || !credentialsData.africastalking.apiKey}
              className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {saving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
              Save
            </button>

            <button
              onClick={() => handleTest('africastalking')}
              disabled={testing.africastalking || !credentialsData.africastalking.apiKey}
              className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {testing.africastalking ? <Loader2 size={18} className="animate-spin" /> : <TestTube size={18} />}
              Send Test SMS
            </button>
          </div>
        </div>
      </div>

      {/* Security Notice */}
      <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
        <div className="flex gap-3">
          <AlertCircle className="text-amber-600 flex-shrink-0" size={20} />
          <div>
            <p className="text-sm font-medium text-amber-800">Security Notice</p>
            <p className="text-sm text-amber-700 mt-1">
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