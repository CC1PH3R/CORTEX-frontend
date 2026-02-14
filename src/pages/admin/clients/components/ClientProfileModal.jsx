import { useState } from 'react';
import { X, User, Package as PackageIcon, Wifi, Clock, DollarSign } from 'lucide-react';
import ClientService from '../../../../services/admin/client.service';
import GraceTab from './GraceTab';
import BalanceTab from './BalanceTab';
import SubscriptionsTab from './SubscriptionsTab';

const ClientProfileModal = ({ client: initialClient, onClose, onUpdate }) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [client, setClient] = useState(initialClient);
  const [loading, setLoading] = useState(false);

  // Refresh client data
  const refreshClient = async () => {
    try {
      setLoading(true);
      const updated = await ClientService.getById(client.id);
      setClient(updated);
      if (onUpdate) onUpdate(updated);
    } catch (error) {
      console.error('Failed to refresh client:', error);
    } finally {
      setLoading(false);
    }
  };

  // Get active subscription
  const activeSubscription = client.subscription?.find(sub => sub.status === 'ACTIVE');
  const hasActiveGrace = client.graceUntil && new Date(client.graceUntil) > new Date();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/20 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
              <User className="text-blue-600" size={24} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">{client.username || client.account}</h2>
              <p className="text-sm text-gray-600">{client.account}</p>
              <p className="text-sm text-gray-500">{client.phone || 'No phone number'}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-gray-200 px-6">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'overview'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            Overview
          </button>
          <button
            onClick={() => setActiveTab('subscriptions')}
            className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors relative ${
              activeTab === 'subscriptions'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            Subscriptions
            {activeSubscription && (
              <span className="absolute top-2 right-0 w-2 h-2 bg-green-500 rounded-full" />
            )}
          </button>
          <button
            onClick={() => setActiveTab('grace')}
            className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors relative ${
              activeTab === 'grace'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            Grace Period
            {hasActiveGrace && (
              <span className="absolute top-2 right-0 w-2 h-2 bg-amber-500 rounded-full" />
            )}
          </button>
          <button
            onClick={() => setActiveTab('balance')}
            className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'balance'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            Balance
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {activeTab === 'overview' && (
            <div className="space-y-4">
              {/* Status Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Package Card */}
                <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                  <div className="flex items-center gap-2 mb-2">
                    <PackageIcon size={18} className="text-gray-600" />
                    <h3 className="font-semibold text-gray-900">Package</h3>
                  </div>
                  <p className="text-lg font-bold text-gray-900">
                    {client.package?.profileName || 'No package'}
                  </p>
                  {client.package && (
                    <p className="text-sm text-gray-600">
                      {client.package.speed}Mbps • KES {client.package.price}/month
                    </p>
                  )}
                </div>

                {/* Router Status Card */}
                <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                  <div className="flex items-center gap-2 mb-2">
                    <Wifi size={18} className="text-gray-600" />
                    <h3 className="font-semibold text-gray-900">Router Status</h3>
                  </div>
                  <div className="flex items-center gap-2">
                    {client.routerStatus === 'ENABLED' ? (
                      <>
                        <div className="w-2 h-2 bg-green-500 rounded-full" />
                        <span className="text-lg font-bold text-green-700">Enabled</span>
                      </>
                    ) : (
                      <>
                        <div className="w-2 h-2 bg-red-500 rounded-full" />
                        <span className="text-lg font-bold text-red-700">Disabled</span>
                      </>
                    )}
                  </div>
                  {hasActiveGrace && (
                    <p className="text-xs text-amber-600 mt-1">Grace period active</p>
                  )}
                </div>

                {/* Credit Balance Card */}
                <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                  <div className="flex items-center gap-2 mb-2">
                    <DollarSign size={18} className="text-gray-600" />
                    <h3 className="font-semibold text-gray-900">Credit Balance</h3>
                  </div>
                  <p className="text-lg font-bold text-gray-900">
                    KES {parseFloat(client.creditBalance || 0).toFixed(2)}
                  </p>
                  {client.creditBalance > 0 && (
                    <p className="text-xs text-green-600">Available for renewal</p>
                  )}
                </div>

                {/* Subscription Card */}
                <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                  <div className="flex items-center gap-2 mb-2">
                    <Clock size={18} className="text-gray-600" />
                    <h3 className="font-semibold text-gray-900">Subscription</h3>
                  </div>
                  {activeSubscription ? (
                    <>
                      <p className="text-sm font-medium text-gray-900">Active</p>
                      <p className="text-xs text-gray-600">
                        Expires: {new Date(activeSubscription.endDate).toLocaleDateString()}
                      </p>
                    </>
                  ) : (
                    <p className="text-sm text-red-600">No active subscription</p>
                  )}
                </div>
              </div>

              {/* Additional Info */}
              <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                <h3 className="font-semibold text-gray-900 mb-3">Details</h3>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <span className="text-gray-600">Service:</span>
                    <span className="ml-2 font-medium text-gray-900">{client.service || 'PPPoE'}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Created:</span>
                    <span className="ml-2 font-medium text-gray-900">
                      {new Date(client.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-600">Last Sync:</span>
                    <span className="ml-2 font-medium text-gray-900">
                      {client.lastSync ? new Date(client.lastSync).toLocaleDateString() : 'Never'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'subscriptions' && (
            <SubscriptionsTab 
              client={client}
            />
          )}

          {activeTab === 'grace' && (
            <GraceTab 
              client={client} 
              onUpdate={refreshClient}
            />
          )}

          {activeTab === 'balance' && (
            <BalanceTab 
              client={client}
            />
          )}
        </div>

        {/* Loading Overlay */}
        {loading && (
          <div className="absolute inset-0 bg-white/50 backdrop-blur-sm flex items-center justify-center rounded-xl">
            <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
          </div>
        )}
      </div>
    </div>
  );
};

export default ClientProfileModal;