import { useState } from 'react';
import { Server, Smartphone, MessageSquare, AlertCircle, Eye, EyeOff, CheckCircle } from 'lucide-react';

// Step 3: Configure integration credentials (all optional)
const TenantCredentialsForm = ({ data, onChange }) => {
  const [showSecrets, setShowSecrets] = useState({
    mpesaConsumerKey: false,
    mpesaConsumerSecret: false,
    atApiKey: false
  });

  const toggleSecret = (field) => {
    setShowSecrets({ ...showSecrets, [field]: !showSecrets[field] });
  };

  const handleChange = (integration, field, value) => {
    onChange({
      ...data,
      [integration]: {
        ...data[integration],
        [field]: value
      }
    });
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-lg font-semibold text-gray-800 mb-2">
          Integration Credentials
        </h2>
        <p className="text-sm text-gray-600">
          Configure third-party integrations (all optional - can be set up later)
        </p>
      </div>

      {/* MikroTik Section */}
      <div className="border border-gray-200 rounded-lg p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-blue-50 rounded-lg">
            <Server size={24} className="text-blue-600" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-gray-800">MikroTik Router</h3>
            <p className="text-sm text-gray-600">Connect to tenant's MikroTik router</p>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Router ID
          </label>
          <input
            type="text"
            value={data.mikrotik.routerId}
            onChange={(e) => handleChange('mikrotik', 'routerId', e.target.value)}
            placeholder="e.g., starlight"
            className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
          />
          <p className="mt-1 text-xs text-gray-500">
            ID of the router configured in the system
          </p>
        </div>
      </div>

      {/* M-Pesa Section */}
      <div className="border border-gray-200 rounded-lg p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-green-50 rounded-lg">
            <Smartphone size={24} className="text-green-600" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-gray-800">M-Pesa Payment Gateway</h3>
            <p className="text-sm text-gray-600">Enable M-Pesa payments for clients</p>
          </div>
        </div>

        <div className="space-y-4">
          {/* Environment */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Environment
            </label>
            <select
              value={data.mpesa.env}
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
                value={data.mpesa.consumerKey}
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
                value={data.mpesa.consumerSecret}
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
              value={data.mpesa.shortcode}
              onChange={(e) => handleChange('mpesa', 'shortcode', e.target.value)}
              placeholder="e.g., 174379"
              className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
            />
            <p className="mt-1 text-xs text-gray-500">
              Your M-Pesa till/paybill number
            </p>
          </div>
        </div>
      </div>

      {/* Africa's Talking Section */}
      <div className="border border-gray-200 rounded-lg p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-purple-50 rounded-lg">
            <MessageSquare size={24} className="text-purple-600" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-gray-800">Africa's Talking SMS</h3>
            <p className="text-sm text-gray-600">Enable SMS notifications for clients</p>
          </div>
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
                value={data.africastalking.apiKey}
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
              value={data.africastalking.username}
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
              value={data.africastalking.senderId}
              onChange={(e) => handleChange('africastalking', 'senderId', e.target.value)}
              placeholder="e.g., CORTEX"
              className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
            />
            <p className="mt-1 text-xs text-gray-500">
              The name that appears as sender (11 characters max)
            </p>
          </div>
        </div>
      </div>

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