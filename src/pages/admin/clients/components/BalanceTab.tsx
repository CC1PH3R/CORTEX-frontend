import { DollarSign, ExternalLink } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui';
import { formatCurrency } from '@/utils';

const BalanceTab = ({ client }: { client: { id: number; account: string; username: string | null; creditBalance: number; package?: { price: number; duration: number } | null } }) => {
  const navigate = useNavigate();

  const handleViewFullLedger = () => {
    navigate(`/credit-ledger?clientId=${client.id}`);
  };

  return (
    <div className="space-y-4">
      {/* Current Balance Card */}
      <div className="p-6 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center">
            <DollarSign className="text-white" size={20} />
          </div>
          <div>
            <p className="text-sm text-gray-600 dark:text-slate-400">Current Balance</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-slate-100">
              {formatCurrency(client.creditBalance || 0)}
            </p>
          </div>
        </div>
        
        {client.creditBalance > 0 && (
          <p className="text-sm text-green-700 dark:text-green-400 mt-2">
            Available for subscription renewal
          </p>
        )}
        
        {client.package && client.creditBalance < client.package.price && (
          <p className="text-sm text-amber-600 dark:text-amber-400 mt-2">
            Need {formatCurrency(client.package.price - client.creditBalance)} more for renewal
          </p>
        )}
      </div>

      {/* View Full Ledger Button */}
      <Button
        variant="outline"
        onClick={handleViewFullLedger}
        className="w-full py-3 border-2"
      >
        <ExternalLink size={18} />
        View Full Credit Ledger
      </Button>

      {/* Quick Info */}
      <div className="p-4 bg-gray-50 dark:bg-slate-900/50 border border-gray-200 dark:border-slate-700 rounded-lg">
        <h3 className="font-semibold text-gray-900 dark:text-slate-100 mb-3">Balance Info</h3>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-600 dark:text-slate-400">Account:</span>
            <span className="font-medium text-gray-900 dark:text-slate-100">{client.account}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600 dark:text-slate-400">Username:</span>
            <span className="font-medium text-gray-900 dark:text-slate-100">{client.username || client.account}</span>
          </div>
          {client.package && (
            <>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-slate-400">Package Price:</span>
                <span className="font-medium text-gray-900 dark:text-slate-100">
                  {formatCurrency(client.package.price)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-slate-400">Duration:</span>
                <span className="font-medium text-gray-900 dark:text-slate-100">
                  {client.package.duration} days
                </span>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Info Note */}
      <div className="p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
        <p className="text-xs text-blue-800 dark:text-blue-300">
          💡 Credit balance is automatically applied when sufficient funds are available. 
          View the full ledger for detailed transaction history.
        </p>
      </div>
    </div>
  );
};

export default BalanceTab;
