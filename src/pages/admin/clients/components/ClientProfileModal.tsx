import { useState } from 'react';
import { User, Package as PackageIcon, Wifi, Clock, DollarSign, Trash2 } from 'lucide-react';
import ClientService from '../../../../services/admin/client.service';
import { Modal, ModalHeader, ModalBody, ModalFooter } from '../../../../components/ui/Modal';
import { Button } from '../../../../components/ui/Button';
import ConfirmDialog from '../../../../components/ui/ConfirmDialog';
import LoadingSpinner from '../../../../components/ui/LoadingSpinner';
import GraceTab from './GraceTab';
import BalanceTab from './BalanceTab';
import SubscriptionsTab from './SubscriptionsTab';
import type { Client } from '../../../../types/models';

const ClientProfileModal = ({ client: initialClient, onClose, onUpdate, onDelete }: { client: Client; onClose: () => void; onUpdate?: (client: Client) => void; onDelete?: (id: number) => Promise<void> }) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [client, setClient] = useState(initialClient);
  const [loading, setLoading] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // Refresh client data
  const refreshClient = async () => {
    try {
      setLoading(true);
      const updated = await ClientService.getById(client.id) as Client;
      setClient(updated);
      if (onUpdate) onUpdate(updated);
    } catch (error: unknown) {
      console.error('Failed to refresh client:', error);
    } finally {
      setLoading(false);
    }
  };

  // Get active subscription
  const activeSubscription = client.subscription?.find((sub) => sub.status === 'ACTIVE');
  const hasActiveGrace = client.graceUntil && new Date(client.graceUntil) > new Date();

  return (
    <>
    <Modal isOpen={true} onClose={onClose} size="lg">
      {/* Header */}
      <ModalHeader>
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
            <User className="text-blue-600" size={24} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-slate-100">{client.username || client.account}</h2>
            <p className="text-sm text-gray-600 dark:text-slate-400">{client.account}</p>
            <p className="text-sm text-gray-500 dark:text-slate-400">{client.phone || 'No phone number'}</p>
          </div>
        </div>
      </ModalHeader>

        {/* Tab Navigation */}
        <div className="flex border-b border-gray-200 dark:border-slate-700 px-6">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'overview'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-500 dark:text-slate-400 hover:text-gray-700'
            }`}
          >
            Overview
          </button>
          <button
            onClick={() => setActiveTab('subscriptions')}
            className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors relative ${
              activeTab === 'subscriptions'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-500 dark:text-slate-400 hover:text-gray-700'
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
                : 'border-transparent text-gray-500 dark:text-slate-400 hover:text-gray-700'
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
                : 'border-transparent text-gray-500 dark:text-slate-400 hover:text-gray-700'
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
                <div className="p-4 bg-gray-50 dark:bg-slate-900/50 rounded-lg border border-gray-200 dark:border-slate-700">
                  <div className="flex items-center gap-2 mb-2">
                    <PackageIcon size={18} className="text-gray-600 dark:text-slate-400" />
                    <h3 className="font-semibold text-gray-900 dark:text-slate-100">Package</h3>
                  </div>
                  <p className="text-lg font-bold text-gray-900 dark:text-slate-100">
                    {client.package?.profileName || 'No package'}
                  </p>
                  {client.package && (
                    <p className="text-sm text-gray-600 dark:text-slate-400">
                      {client.package.speed}Mbps • KES {client.package.price}/month
                    </p>
                  )}
                </div>

                {/* Router Status Card */}
                <div className="p-4 bg-gray-50 dark:bg-slate-900/50 rounded-lg border border-gray-200 dark:border-slate-700">
                  <div className="flex items-center gap-2 mb-2">
                    <Wifi size={18} className="text-gray-600 dark:text-slate-400" />
                    <h3 className="font-semibold text-gray-900 dark:text-slate-100">Router Status</h3>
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
                <div className="p-4 bg-gray-50 dark:bg-slate-900/50 rounded-lg border border-gray-200 dark:border-slate-700">
                  <div className="flex items-center gap-2 mb-2">
                    <DollarSign size={18} className="text-gray-600 dark:text-slate-400" />
                    <h3 className="font-semibold text-gray-900 dark:text-slate-100">Credit Balance</h3>
                  </div>
                  <p className="text-lg font-bold text-gray-900 dark:text-slate-100">
                    KES {(client.creditBalance || 0).toFixed(2)}
                  </p>
                  {client.creditBalance > 0 && (
                    <p className="text-xs text-green-600">Available for renewal</p>
                  )}
                </div>

                {/* Subscription Card */}
                <div className="p-4 bg-gray-50 dark:bg-slate-900/50 rounded-lg border border-gray-200 dark:border-slate-700">
                  <div className="flex items-center gap-2 mb-2">
                    <Clock size={18} className="text-gray-600 dark:text-slate-400" />
                    <h3 className="font-semibold text-gray-900 dark:text-slate-100">Subscription</h3>
                  </div>
                  {activeSubscription ? (
                    <>
                      <p className="text-sm font-medium text-gray-900 dark:text-slate-100">Active</p>
                      <p className="text-xs text-gray-600 dark:text-slate-400">
                        Expires: {new Date(activeSubscription.endDate).toLocaleDateString()}
                      </p>
                    </>
                  ) : (
                    <p className="text-sm text-red-600">No active subscription</p>
                  )}
                </div>
              </div>

              {/* Additional Info */}
              <div className="p-4 bg-gray-50 dark:bg-slate-900/50 rounded-lg border border-gray-200 dark:border-slate-700">
                <h3 className="font-semibold text-gray-900 dark:text-slate-100 mb-3">Details</h3>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <span className="text-gray-600 dark:text-slate-400">Service:</span>
                    <span className="ml-2 font-medium text-gray-900 dark:text-slate-100">{client.service || 'PPPoE'}</span>
                  </div>
                  <div>
                    <span className="text-gray-600 dark:text-slate-400">Created:</span>
                    <span className="ml-2 font-medium text-gray-900 dark:text-slate-100">
                      {new Date(client.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-600 dark:text-slate-400">Last Sync:</span>
                    <span className="ml-2 font-medium text-gray-900 dark:text-slate-100">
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

        {loading && (
          <div className="absolute inset-0 bg-white dark:bg-slate-800/50 backdrop-blur-sm flex items-center justify-center rounded-xl z-10">
            <LoadingSpinner size="lg" />
          </div>
        )}

        <ModalFooter>
          <Button
            variant="danger"
            onClick={() => setShowDeleteConfirm(true)}
            disabled={deleting}
          >
            <Trash2 size={16} />
            Delete Client
          </Button>
        </ModalFooter>
    </Modal>

    <ConfirmDialog
      isOpen={showDeleteConfirm}
      title="Permanently Delete Client?"
      message={`This will permanently delete ${client.account} and all their data:\n\n• MikroTik PPP secret removed\n• All subscriptions deleted\n• Credit balance wiped\n\nPayment transaction records are preserved for financial audit. This action cannot be undone.`}
      confirmLabel="Delete Permanently"
      variant="danger"
      loading={deleting}
      onConfirm={async () => {
        setDeleting(true);
        try {
          await onDelete?.(client.id);
          setShowDeleteConfirm(false);
          onClose();
        } finally {
          setDeleting(false);
        }
      }}
      onCancel={() => setShowDeleteConfirm(false)}
    />
    </>
  );
};

export default ClientProfileModal;
