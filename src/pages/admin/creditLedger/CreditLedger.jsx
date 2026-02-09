import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Wallet, Users, TrendingUp, Plus, Zap } from 'lucide-react';
import toast from 'react-hot-toast';
import CreditLedgerService from '../../../services/admin/creditLedger.service';
import CreditLedgerTable from './components/CreditLedgerTable';
import BalanceAdjustmentModal from './components/BalanceAdjustmentModal';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';

export default function CreditLedger() {
  const [searchParams] = useSearchParams();
  const clientIdFromUrl = searchParams.get('clientId');

  const [clientsWithBalance, setClientsWithBalance] = useState([]);
  const [selectedClient, setSelectedClient] = useState(null);
  const [balanceData, setBalanceData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showAdjustmentModal, setShowAdjustmentModal] = useState(false);
  const [allClients, setAllClients] = useState([]);
  const [activating, setActivating] = useState(false);

  useEffect(() => {
    fetchClientsWithBalance();
    fetchAllClients();
  }, []);

  useEffect(() => {
    if (clientIdFromUrl && allClients.length > 0) {
      const client = allClients.find(c => c.id === parseInt(clientIdFromUrl));
      if (client) {
        handleSelectClient(parseInt(clientIdFromUrl));
      }
    }
  }, [clientIdFromUrl, allClients]);

  const fetchClientsWithBalance = async () => {
    try {
      setLoading(true);
      const response = await CreditLedgerService.getClientsWithBalance();
      setClientsWithBalance(response.data || []);
    } catch (error) {
      console.error('Error fetching clients with balance:', error);
      toast.error('Failed to load clients with balance');
    } finally {
      setLoading(false);
    }
  };

  const fetchAllClients = async () => {
    try {
      const response = await CreditLedgerService.getClients();
      setAllClients(response.data || []);
    } catch (error) {
      console.error('Error fetching all clients:', error);
    }
  };

  const handleSelectClient = async (clientId) => {
    try {
      setLoading(true);
      const response = await CreditLedgerService.getClientBalance(clientId, 50);
      setBalanceData(response.data);
      setSelectedClient(clientId);
      toast.success('Balance loaded successfully');
    } catch (error) {
      console.error('Error fetching client balance:', error);
      toast.error('Failed to load client balance');
    } finally {
      setLoading(false);
    }
  };

  const handleAdjustmentSuccess = () => {
    setShowAdjustmentModal(false);
    if (selectedClient) {
      handleSelectClient(selectedClient);
    }
    fetchClientsWithBalance();
    toast.success('Balance adjusted successfully');
  };

  const handleActivateSubscription = async (clientId) => {
    try {
      setActivating(true);
      const response = await CreditLedgerService.activateSubscription(clientId);
      
      if (response.success) {
        toast.success(response.message || 'Subscription activated successfully!');
        
        // Refresh data
        await fetchClientsWithBalance();
        if (selectedClient === clientId) {
          await handleSelectClient(clientId);
        }
      } else {
        toast.error(response.error || 'Failed to activate subscription');
      }
    } catch (error) {
      console.error('Error activating subscription:', error);
      const errorMessage = error.response?.data?.error || error.message || 'Failed to activate subscription';
      toast.error(errorMessage);
    } finally {
      setActivating(false);
    }
  };

  const calculateTotalBalance = () => {
    return clientsWithBalance.reduce((sum, client) => sum + (client.creditBalance || 0), 0);
  };

  const countReadyForActivation = () => {
    return clientsWithBalance.filter(client => 
      client.package && client.creditBalance >= client.package.price
    ).length;
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Credit Balance Management</h1>
          <p className="text-sm text-gray-600 mt-1">
            View and manage client credit balances and transaction history
          </p>
        </div>
        {selectedClient && (
          <button
            onClick={() => setShowAdjustmentModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus size={20} />
            Adjust Balance
          </button>
        )}
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Credit Balance</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">
                KES {calculateTotalBalance().toLocaleString()}
              </p>
            </div>
            <div className="p-3 bg-blue-100 rounded-lg">
              <Wallet className="text-blue-600" size={24} />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Clients with Balance</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">
                {clientsWithBalance.length}
              </p>
            </div>
            <div className="p-3 bg-green-100 rounded-lg">
              <Users className="text-green-600" size={24} />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Ready for Activation</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">
                {countReadyForActivation()}
              </p>
            </div>
            <div className="p-3 bg-purple-100 rounded-lg">
              <TrendingUp className="text-purple-600" size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* Client Selection and Balance Details */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Client List */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg border border-gray-200">
            <div className="p-4 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900">Clients with Balance</h2>
              <p className="text-sm text-gray-600 mt-1">Select a client to view details</p>
            </div>
            <div className="divide-y divide-gray-200 max-h-[600px] overflow-y-auto">
              {loading && !selectedClient ? (
                <div className="p-8">
                  <LoadingSpinner size="md" text="Loading clients..." />
                </div>
              ) : clientsWithBalance.length === 0 ? (
                <div className="p-8 text-center text-gray-500">
                  <Wallet className="mx-auto mb-2 text-gray-400" size={32} />
                  <p>No clients with balance</p>
                </div>
              ) : (
                clientsWithBalance.map((client) => (
                  <button
                    key={client.id}
                    onClick={() => handleSelectClient(client.id)}
                    className={`w-full p-4 text-left hover:bg-gray-50 transition-colors ${
                      selectedClient === client.id ? 'bg-blue-50 border-l-4 border-blue-600' : ''
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <p className="font-medium text-gray-900">{client.username || client.account}</p>
                        <p className="text-xs text-gray-500">{client.account}</p>
                        <p className="text-sm text-gray-600">{client.phone || 'No phone'}</p>
                        {client.package && (
                          <p className="text-xs text-gray-500 mt-1">{client.package.profileName}</p>
                        )}
                      </div>
                      <div className="text-right">
                        <p className={`font-bold ${
                          client.package && client.creditBalance >= client.package.price
                            ? 'text-green-600'
                            : 'text-blue-600'
                        }`}>
                          KES {client.creditBalance.toFixed(2)}
                        </p>
                        {client.package && client.creditBalance >= client.package.price && (
                          <div className="mt-2 space-y-1">
                            <span className="inline-block px-2 py-0.5 text-xs font-medium bg-green-100 text-green-800 rounded">
                              Ready
                            </span>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleActivateSubscription(client.id);
                              }}
                              disabled={activating}
                              className="w-full mt-1 px-2 py-1 text-xs font-medium bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-1"
                            >
                              <Zap size={12} />
                              Activate
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Balance Details and Transactions */}
        <div className="lg:col-span-2">
          {!selectedClient ? (
            <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
              <Wallet className="mx-auto mb-4 text-gray-400" size={48} />
              <p className="text-gray-600">Select a client to view balance details</p>
            </div>
          ) : loading ? (
            <div className="bg-white rounded-lg border border-gray-200 p-12">
              <LoadingSpinner size="lg" text="Loading balance details..." />
            </div>
          ) : balanceData ? (
            <div className="space-y-6">
              {/* Client Balance Card */}
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">{balanceData.client.username || balanceData.client.account}</h3>
                    <p className="text-sm text-gray-600">{balanceData.client.account}</p> 
                    {balanceData.client.package && (
                      <p className="text-sm text-gray-600 mt-1">
                        Package: {balanceData.client.package.profileName} (KES {balanceData.client.package.price})
                      </p>
                    )}
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-600">Current Balance</p>
                    <p className="text-3xl font-bold text-blue-600">
                      KES {balanceData.client.creditBalance.toFixed(2)}
                    </p>
                  </div>
                </div>
                {balanceData.hasSufficientBalance && (
                  <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg flex items-center justify-between">
                    <p className="text-sm text-green-800 font-medium">
                      ✓ Sufficient balance for package activation
                    </p>
                    <button
                      onClick={() => handleActivateSubscription(selectedClient)}
                      disabled={activating}
                      className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm font-medium"
                    >
                      <Zap size={16} />
                      {activating ? 'Activating...' : 'Activate Now'}
                    </button>
                  </div>
                )}
                {!balanceData.hasSufficientBalance && balanceData.client.package && (
                  <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <p className="text-sm text-yellow-800 font-medium">
                      Need KES {(balanceData.client.package.price - balanceData.client.creditBalance).toFixed(2)} more
                    </p>
                  </div>
                )}
              </div>

              {/* Transaction History */}
              <CreditLedgerTable transactions={balanceData.transactions} />
            </div>
          ) : null}
        </div>
      </div>

      {/* Balance Adjustment Modal */}
      {showAdjustmentModal && selectedClient && (
        <BalanceAdjustmentModal
          clientId={selectedClient}
          clientName={balanceData?.client?.name}
          currentBalance={balanceData?.client?.creditBalance}
          onClose={() => setShowAdjustmentModal(false)}
          onSuccess={handleAdjustmentSuccess}
        />
      )}
    </div>
  );
}