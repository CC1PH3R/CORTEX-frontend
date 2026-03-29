import { Building2, User, Server, Smartphone, MessageSquare, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { Card, CardBody } from '../../../../components/ui/Card';
import type { TenantCredentialsData } from '../../../../types/models';

// Step 4: Review all information before creating tenant
const OnboardingSummary = ({ tenantData, adminData, credentialsData }: { tenantData: { name: string; displayName: string; subdomain: string; subscriptionTier: string; pricePerClient: number }; adminData: { adminUsername: string; adminEmail: string }; credentialsData: TenantCredentialsData }) => {
  // Check which credentials are configured
  const hasCredentials = {
    mikrotik: !!credentialsData.mikrotik.routerId,
    mpesa: !!(credentialsData.mpesa.consumerKey && credentialsData.mpesa.consumerSecret),
    africastalking: !!(credentialsData.africastalking.apiKey && credentialsData.africastalking.username)
  };

  const credentialsCount = Object.values(hasCredentials).filter(Boolean).length;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-gray-800 mb-2">
          Review & Confirm
        </h2>
        <p className="text-sm text-gray-600">
          Please review all information before creating the tenant
        </p>
      </div>

      {/* Tenant Information */}
      <Card>
        <CardBody>
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-green-50 rounded-lg">
            <Building2 size={24} className="text-green-600" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-gray-800">Tenant Information</h3>
            <p className="text-sm text-gray-600">Basic tenant details</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-gray-600">Tenant Name</p>
            <p className="text-sm font-medium text-gray-800">{tenantData.name}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Display Name</p>
            <p className="text-sm font-medium text-gray-800">{tenantData.displayName}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Subdomain</p>
            <p className="text-sm font-medium text-gray-800">
              {tenantData.subdomain}.cortexautobill.com
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Subscription Tier</p>
            <p className="text-sm font-medium text-gray-800 capitalize">
              {tenantData.subscriptionTier}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Price per Client</p>
            <p className="text-sm font-medium text-gray-800">
              KES {tenantData.pricePerClient.toLocaleString()}
            </p>
          </div>
        </div>
        </CardBody>
      </Card>

      {/* Admin User */}
      <Card>
        <CardBody>
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-blue-50 rounded-lg">
            <User size={24} className="text-blue-600" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-gray-800">Admin User</h3>
            <p className="text-sm text-gray-600">Primary administrator account</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-gray-600">Username</p>
            <p className="text-sm font-medium text-gray-800">{adminData.adminUsername}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Email</p>
            <p className="text-sm font-medium text-gray-800">{adminData.adminEmail}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Password</p>
            <p className="text-sm font-medium text-gray-800">••••••••</p>
          </div>
        </div>
        </CardBody>
      </Card>

      {/* Integrations Status */}
      <Card>
        <CardBody>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-semibold text-gray-800">Integrations</h3>
            <p className="text-sm text-gray-600">
              {credentialsCount} of 3 configured
            </p>
          </div>
        </div>

        <div className="space-y-3">
          {/* MikroTik */}
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-3">
              <Server size={20} className="text-gray-600" />
              <div>
                <p className="text-sm font-medium text-gray-800">MikroTik Router</p>
                {hasCredentials.mikrotik && (
                  <p className="text-xs text-gray-500">Router ID: {credentialsData.mikrotik.routerId}</p>
                )}
              </div>
            </div>
            {hasCredentials.mikrotik ? (
              <CheckCircle size={20} className="text-green-600" />
            ) : (
              <XCircle size={20} className="text-gray-400" />
            )}
          </div>

          {/* M-Pesa */}
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-3">
              <Smartphone size={20} className="text-gray-600" />
              <div>
                <p className="text-sm font-medium text-gray-800">M-Pesa Gateway</p>
                {hasCredentials.mpesa && (
                  <p className="text-xs text-gray-500">
                    {credentialsData.mpesa.env && credentialsData.mpesa.env.includes('sandbox') ? 'Sandbox' : 'Production'} - 
                    Shortcode: {credentialsData.mpesa.shortcode || 'Not set'}
                  </p>
                )}
              </div>
            </div>
            {hasCredentials.mpesa ? (
              <CheckCircle size={20} className="text-green-600" />
            ) : (
              <XCircle size={20} className="text-gray-400" />
            )}
          </div>

          {/* Africa's Talking */}
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-3">
              <MessageSquare size={20} className="text-gray-600" />
              <div>
                <p className="text-sm font-medium text-gray-800">Africa's Talking SMS</p>
                {hasCredentials.africastalking && (
                  <p className="text-xs text-gray-500">
                    Username: {credentialsData.africastalking.username}
                  </p>
                )}
              </div>
            </div>
            {hasCredentials.africastalking ? (
              <CheckCircle size={20} className="text-green-600" />
            ) : (
              <XCircle size={20} className="text-gray-400" />
            )}
          </div>
        </div>
        </CardBody>
      </Card>

      {/* Warning/Info Boxes */}
      {credentialsCount === 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
          <div className="flex gap-3">
            <AlertCircle className="text-amber-600 flex-shrink-0" size={20} />
            <div>
              <p className="text-sm font-medium text-amber-800">No Integrations Configured</p>
              <p className="text-sm text-amber-700 mt-1">
                The tenant will be created without any integration credentials. 
                You can configure these later from the tenant details page.
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="bg-green-50 border border-green-200 rounded-lg p-4">
        <div className="flex gap-3">
          <CheckCircle className="text-green-600 flex-shrink-0" size={20} />
          <div>
            <p className="text-sm font-medium text-green-800">Ready to Create</p>
            <p className="text-sm text-green-700 mt-1">
              Click "Complete" to create the tenant with the information above. 
              The admin user will receive an email with their login credentials.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OnboardingSummary;
