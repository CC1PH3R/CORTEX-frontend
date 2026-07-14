import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Wallet, Users, TrendingUp, Minus, Zap } from 'lucide-react';
import PageHeader from '@/components/ui/PageHeader';
import CreditLedgerService from '@/services/admin/creditLedger.service';
import CreditLedgerTable from './components/CreditLedgerTable';
import BalanceAdjustmentModal from './components/BalanceAdjustmentModal';
import { Button } from '@/components/ui/Button';
import { StatCard } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import useToast from '@/hooks/useToast';
import useModal from '@/hooks/useModal';
import {
  useClientsWithBalanceQuery,
  useCreditBalanceQuery,
  useInvalidateCreditLedger,
} from '@/hooks/queries/useCreditLedger';
import { useClientsQuery } from '@/hooks/queries';
import { formatCurrency } from '@/utils';

export default function CreditLedger() {
  const [searchParams] = useSearchParams();
  const clientIdFromUrl = searchParams.get('clientId');

  const [selectedClient, setSelectedClient] = useState<number | null>(null);
  const [activating, setActivating] = useState(false);

  const toast = useToast();
  const adjustmentModal = useModal();
  const invalidateCreditLedger = useInvalidateCreditLedger();

  const {
    data: clientsWithBalance = [],
    isLoading: listLoading,
  } = useClientsWithBalanceQuery();

  const { data: allClients = [] } = useClientsQuery();

  const {
    data: balanceData,
    isLoading: balanceLoading,
    isFetching: balanceFetching,
  } = useCreditBalanceQuery(selectedClient);

  useEffect(() => {
    if (clientIdFromUrl && allClients.length > 0) {
      const id = parseInt(clientIdFromUrl, 10);
      if (allClients.some((c) => c.id === id)) {
        setSelectedClient(id);
      }
    }
  }, [clientIdFromUrl, allClients]);

  const handleSelectClient = (clientId: number) => {
    setSelectedClient(clientId);
  };

  const handleAdjustmentSuccess = async () => {
    adjustmentModal.close();
    await invalidateCreditLedger();
    toast.success('Balance adjusted successfully');
  };

  const handleActivateSubscription = async (clientId: number) => {
    try {
      setActivating(true);
      const response = await CreditLedgerService.activateSubscription(clientId);

      if (response.success) {
        toast.success(response.message || 'Subscription activated successfully!');
        await invalidateCreditLedger();
      } else {
        toast.error(response.error || 'Failed to activate subscription');
      }
    } catch (error) {
      console.error('Error activating subscription:', error);
      const errorMessage =
        (error as { response?: { data?: { error?: string } } })?.response?.data?.error ||
        (error as Error)?.message ||
        'Failed to activate subscription';
      toast.error(errorMessage);
    } finally {
      setActivating(false);
    }
  };

  const calculateTotalBalance = () => {
    return clientsWithBalance.reduce((sum, client) => sum + (client.creditBalance || 0), 0);
  };

  const countReadyForActivation = () => {
    return clientsWithBalance.filter(
      (client) => client.package && client.creditBalance >= client.package.price
    ).length;
  };

  const detailLoading = selectedClient != null && (balanceLoading || balanceFetching) && !balanceData;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Credit Ledger"
        subtitle="View and manage client credit balances and transaction history"
        color="emerald"
        icon={<Wallet size={20} />}
      />

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-6">
        <StatCard
          label="Total Credit Balance"
          value={formatCurrency(calculateTotalBalance())}
          color="blue"
          icon={<Wallet className="w-4 h-4" />}
        />
        <StatCard
          label="Clients with Balance"
          value={clientsWithBalance.length}
          color="green"
          icon={<Users className="w-4 h-4" />}
        />
        <StatCard
          label="Ready for Activation"
          value={countReadyForActivation()}
          color="purple"
          icon={<TrendingUp className="w-4 h-4" />}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <div className="bg-white dark:bg-slate-800 rounded-lg border border-gray-200 dark:border-slate-700">
            <div className="p-4 border-b border-gray-200 dark:border-slate-700">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-slate-100">Clients with Balance</h2>
              <p className="text-sm text-gray-600 dark:text-slate-400 mt-1">Select a client to view details</p>
            </div>
            <div className="divide-y divide-gray-200 dark:divide-slate-700 max-h-[600px] overflow-y-auto">
              {listLoading ? (
                <div className="p-8 text-center text-gray-500 dark:text-slate-400">
                  <p>Loading…</p>
                </div>
              ) : clientsWithBalance.length === 0 ? (
                <div className="p-8 text-center text-gray-500 dark:text-slate-400">
                  <Wallet className="mx-auto mb-2 text-gray-400 dark:text-slate-500" size={32} />
                  <p>No clients with balance</p>
                </div>
              ) : (
                clientsWithBalance.map((client) => (
                  <button
                    key={client.id}
                    type="button"
                    onClick={() => handleSelectClient(client.id)}
                    className={`w-full p-4 text-left hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors ${
                      selectedClient === client.id ? 'bg-blue-50 dark:bg-blue-900/30 border-l-4 border-blue-600' : ''
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-gray-900 dark:text-slate-100 truncate">
                          {client.username || client.account}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-slate-400">{client.account}</p>
                        <p className="text-xs text-gray-500 dark:text-slate-400">{client.phone || 'No phone'}</p>
                        {client.package && (
                          <p className="text-xs text-gray-400 dark:text-slate-500 mt-0.5">
                            {client.package.profileName}
                          </p>
                        )}
                      </div>
                      <div className="text-right shrink-0 ml-2">
                        <p
                          className={`text-sm font-bold ${
                            client.package && client.creditBalance >= client.package.price
                              ? 'text-green-600'
                              : 'text-blue-600'
                          }`}
                        >
                          {formatCurrency(client.creditBalance)}
                        </p>
                        {client.package && client.creditBalance >= client.package.price && (
                          <Badge variant="success" className="mt-1 text-xs">
                            Ready
                          </Badge>
                        )}
                      </div>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>

        <div className="lg:col-span-2">
          {!selectedClient ? (
            <div className="bg-white dark:bg-slate-800 rounded-lg border border-gray-200 dark:border-slate-700 p-12 text-center">
              <Wallet className="mx-auto mb-4 text-gray-400 dark:text-slate-500" size={48} />
              <p className="text-gray-600 dark:text-slate-400">Select a client to view balance details</p>
            </div>
          ) : balanceData ? (
            <div className="space-y-4">
              <div className="bg-white dark:bg-slate-800 rounded-lg border border-gray-200 dark:border-slate-700 p-5">
                <div className="flex justify-between items-start gap-4">
                  <div className="min-w-0">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-slate-100 truncate">
                      {balanceData.client.username || balanceData.client.account}
                    </h3>
                    <p className="text-sm text-gray-500 dark:text-slate-400">{balanceData.client.account}</p>
                    {balanceData.client.package && (
                      <p className="text-sm text-gray-500 dark:text-slate-400 mt-0.5">
                        Package:{' '}
                        <span className="font-medium text-gray-700 dark:text-slate-300">
                          {balanceData.client.package.profileName}
                        </span>
                        <span className="text-gray-400 dark:text-slate-500">
                          {' '}
                          · {formatCurrency(balanceData.client.package.price)}
                        </span>
                      </p>
                    )}
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs text-gray-500 dark:text-slate-400 mb-0.5">Current Balance</p>
                    <p className="text-2xl font-bold text-blue-600">
                      {formatCurrency(balanceData.client.creditBalance)}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2 pt-4 border-t border-gray-100 dark:border-slate-700/50">
                  <Button onClick={adjustmentModal.open}>
                    <Minus size={15} />
                    Deduct Balance
                  </Button>
                  {balanceData.hasSufficientBalance && (
                    <Button
                      variant="success"
                      onClick={() => handleActivateSubscription(selectedClient)}
                      disabled={activating}
                    >
                      <Zap size={15} />
                      {activating ? 'Activating...' : 'Activate Now'}
                    </Button>
                  )}
                  {balanceData.hasSufficientBalance ? (
                    <span className="text-sm text-green-700 font-medium">✓ Sufficient balance for activation</span>
                  ) : balanceData.client.package ? (
                    <span className="text-sm text-amber-600 font-medium">
                      Needs{' '}
                      {formatCurrency(balanceData.client.package.price - balanceData.client.creditBalance)} more
                    </span>
                  ) : null}
                </div>
              </div>

              <CreditLedgerTable transactions={balanceData.transactions} />
            </div>
          ) : detailLoading ? (
            <div className="bg-white dark:bg-slate-800 rounded-lg border border-gray-200 dark:border-slate-700 p-12 text-center">
              <p className="text-sm text-gray-500 dark:text-slate-400">Loading balance details...</p>
            </div>
          ) : null}
        </div>
      </div>

      {adjustmentModal.isOpen && selectedClient && (
        <BalanceAdjustmentModal
          clientId={selectedClient}
          clientName={balanceData?.client?.username ?? balanceData?.client?.account}
          currentBalance={balanceData?.client?.creditBalance ?? 0}
          onClose={adjustmentModal.close}
          onSuccess={handleAdjustmentSuccess}
        />
      )}
    </div>
  );
}
