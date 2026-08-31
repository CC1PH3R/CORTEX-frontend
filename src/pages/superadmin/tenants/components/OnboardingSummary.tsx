import { Building2, User, Server, Smartphone, MessageSquare, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { formatCurrency } from '@/utils/formatters';
import type { TenantCredentialsData } from '@/types/models';

// Step 4: Review all information before creating tenant
const OnboardingSummary = ({ tenantData, adminData, credentialsData }: { tenantData: { name: string; displayName: string; subdomain: string; subscriptionTier: string; pricePerClient: number; hotspotCommissionPercent: number }; adminData: { adminUsername: string; adminEmail: string }; credentialsData: TenantCredentialsData }) => {
  // Check which credentials are configured
  const hasCredentials = {
    mikrotik: !!credentialsData.mikrotik.routerId,
    mpesa: !!(credentialsData.mpesa.consumerKey && credentialsData.mpesa.consumerSecret),
    // STK readiness is a sub-status of M-Pesa, not a fourth integration
    mpesaStk: !!(
      credentialsData.mpesa.consumerKey &&
      credentialsData.mpesa.consumerSecret &&
      credentialsData.mpesa.shortcode &&
      credentialsData.mpesa.passkey
    ),
    africastalking: !!(credentialsData.africastalking.apiKey && credentialsData.africastalking.username)
  };

  const credentialsCount = [
    hasCredentials.mikrotik,
    hasCredentials.mpesa,
    hasCredentials.africastalking,
  ].filter(Boolean).length;

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold text-gray-800 dark:text-slate-200">
          Review & Confirm
        </h2>
        <p className="text-sm text-gray-600 dark:text-slate-400">
          Please review all information before creating the tenant
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        {/* Tenant Information */}
        <div className="rounded-lg border border-gray-200 dark:border-slate-700 p-3 lg:col-span-2">
          <div className="flex items-center gap-2 mb-3">
            <div className="p-1.5 bg-green-50 dark:bg-green-900/30 rounded-md">
              <Building2 size={16} className="text-green-600" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-gray-800 dark:text-slate-200">Tenant Information</h3>
              <p className="text-xs text-gray-500 dark:text-slate-400">Basic tenant details</p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-2">
            <div>
              <p className="text-xs text-gray-500 dark:text-slate-400">Tenant Name</p>
              <p className="text-sm font-medium text-gray-800 dark:text-slate-200">{tenantData.name}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500 dark:text-slate-400">Display Name</p>
              <p className="text-sm font-medium text-gray-800 dark:text-slate-200">{tenantData.displayName}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500 dark:text-slate-400">Subdomain</p>
              <p className="text-sm font-medium text-gray-800 dark:text-slate-200 truncate" title={`${tenantData.subdomain}.cortexautobill.com`}>
                {tenantData.subdomain}.cortexautobill.com
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-500 dark:text-slate-400">Subscription Tier</p>
              <p className="text-sm font-medium text-gray-800 dark:text-slate-200 capitalize">
                {tenantData.subscriptionTier}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-500 dark:text-slate-400">Price per Client</p>
              <p className="text-sm font-medium text-gray-800 dark:text-slate-200">
                {formatCurrency(tenantData.pricePerClient, 'KSH', 0)}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-500 dark:text-slate-400">Hotspot commission</p>
              <p className="text-sm font-medium text-gray-800 dark:text-slate-200">
                {tenantData.hotspotCommissionPercent}%
              </p>
            </div>
          </div>
        </div>

        {/* Admin User */}
        <div className="rounded-lg border border-gray-200 dark:border-slate-700 p-3">
          <div className="flex items-center gap-2 mb-3">
            <div className="p-1.5 bg-blue-50 dark:bg-blue-900/30 rounded-md">
              <User size={16} className="text-blue-600" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-gray-800 dark:text-slate-200">Admin User</h3>
              <p className="text-xs text-gray-500 dark:text-slate-400">Primary administrator</p>
            </div>
          </div>

          <div className="space-y-2">
            <div>
              <p className="text-xs text-gray-500 dark:text-slate-400">Username</p>
              <p className="text-sm font-medium text-gray-800 dark:text-slate-200">{adminData.adminUsername}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500 dark:text-slate-400">Email</p>
              <p className="text-sm font-medium text-gray-800 dark:text-slate-200 break-all">{adminData.adminEmail}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500 dark:text-slate-400">Password</p>
              <p className="text-sm font-medium text-gray-800 dark:text-slate-200">••••••••</p>
            </div>
          </div>
        </div>
      </div>

      {/* Integrations Status */}
      <div className="rounded-lg border border-gray-200 dark:border-slate-700 p-3">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-gray-800 dark:text-slate-200">Integrations</h3>
          <p className="text-xs text-gray-500 dark:text-slate-400">
            {credentialsCount} of 3 configured
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <div className="flex items-center justify-between gap-2 p-2 bg-gray-50 dark:bg-slate-900/50 rounded-lg">
            <div className="flex items-center gap-2 min-w-0">
              <Server size={16} className="text-gray-600 dark:text-slate-400 shrink-0" />
              <div className="min-w-0">
                <p className="text-sm font-medium text-gray-800 dark:text-slate-200">MikroTik</p>
                {hasCredentials.mikrotik && (
                  <p className="text-xs text-gray-500 dark:text-slate-400 truncate">
                    {credentialsData.mikrotik.routerId}
                  </p>
                )}
              </div>
            </div>
            {hasCredentials.mikrotik ? (
              <CheckCircle size={16} className="text-green-600 shrink-0" />
            ) : (
              <XCircle size={16} className="text-gray-400 dark:text-slate-500 shrink-0" />
            )}
          </div>

          <div className="flex items-center justify-between gap-2 p-2 bg-gray-50 dark:bg-slate-900/50 rounded-lg">
            <div className="flex items-center gap-2 min-w-0">
              <Smartphone size={16} className="text-gray-600 dark:text-slate-400 shrink-0" />
              <div className="min-w-0">
                <p className="text-sm font-medium text-gray-800 dark:text-slate-200">M-Pesa</p>
                {hasCredentials.mpesa && (
                  <p className="text-xs text-gray-500 dark:text-slate-400 truncate">
                    {credentialsData.mpesa.env && credentialsData.mpesa.env.includes('sandbox') ? 'Sandbox' : 'Production'}
                    {' · '}
                    {credentialsData.mpesa.shortcode || 'No shortcode'}
                    {' · STK: '}
                    {hasCredentials.mpesaStk ? 'set' : 'missing'}
                  </p>
                )}
              </div>
            </div>
            {hasCredentials.mpesa ? (
              <CheckCircle size={16} className="text-green-600 shrink-0" />
            ) : (
              <XCircle size={16} className="text-gray-400 dark:text-slate-500 shrink-0" />
            )}
          </div>

          <div className="flex items-center justify-between gap-2 p-2 bg-gray-50 dark:bg-slate-900/50 rounded-lg">
            <div className="flex items-center gap-2 min-w-0">
              <MessageSquare size={16} className="text-gray-600 dark:text-slate-400 shrink-0" />
              <div className="min-w-0">
                <p className="text-sm font-medium text-gray-800 dark:text-slate-200">SMS</p>
                {hasCredentials.africastalking && (
                  <p className="text-xs text-gray-500 dark:text-slate-400 truncate">
                    {credentialsData.africastalking.username}
                  </p>
                )}
              </div>
            </div>
            {hasCredentials.africastalking ? (
              <CheckCircle size={16} className="text-green-600 shrink-0" />
            ) : (
              <XCircle size={16} className="text-gray-400 dark:text-slate-500 shrink-0" />
            )}
          </div>
        </div>
      </div>

      {credentialsCount === 0 && (
        <div className="flex items-center gap-2 rounded-lg border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 px-3 py-2">
          <AlertCircle className="text-amber-600 dark:text-amber-400 flex-shrink-0" size={16} />
          <p className="text-sm text-amber-800 dark:text-amber-300">
            No integrations configured — you can add them later from tenant details.
          </p>
        </div>
      )}

      <div className="flex items-center gap-2 rounded-lg border border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-950/30 px-3 py-2">
        <CheckCircle className="text-green-600 flex-shrink-0" size={16} />
        <p className="text-sm text-green-800 dark:text-green-300">
          Click Complete to create the tenant. The admin will receive an email with their login credentials.
        </p>
      </div>
    </div>
  );
};

export default OnboardingSummary;
