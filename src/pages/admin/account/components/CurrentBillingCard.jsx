import { DollarSign, Users, Calendar, CheckCircle, Clock } from 'lucide-react';

const CurrentBillingCard = ({ billing }) => {
  if (!billing) return null;

  const isFinalized = billing.status === 'FINALIZED';

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold text-gray-800">Current Billing Period</h2>
        <div className={`flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium ${
          isFinalized 
            ? 'bg-green-50 text-green-700 border border-green-200' 
            : 'bg-blue-50 text-blue-700 border border-blue-200'
        }`}>
          {isFinalized ? (
            <>
              <CheckCircle size={14} />
              Finalized
            </>
          ) : (
            <>
              <Clock size={14} />
              Active
            </>
          )}
        </div>
      </div>

      {/* Period */}
      <div className="mb-6 p-4 bg-gray-50 rounded-lg">
        <div className="flex items-center gap-2 text-sm text-gray-600 mb-1">
          <Calendar size={16} />
          Billing Period
        </div>
        <p className="text-lg font-semibold text-gray-900">{billing.period.month}</p>
        <p className="text-xs text-gray-500 mt-1">
          {new Date(billing.period.start).toLocaleDateString()} - {new Date(billing.period.end).toLocaleDateString()}
        </p>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Active Clients */}
        <div className="p-4 bg-blue-50 rounded-lg border border-blue-100">
          <div className="flex items-center gap-2 text-sm text-blue-600 mb-2">
            <Users size={16} />
            Active Clients
          </div>
          <p className="text-2xl font-bold text-blue-700">{billing.activeClients}</p>
        </div>

        {/* Price Per Client */}
        <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
          <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
            <DollarSign size={16} />
            Per Client
          </div>
          <p className="text-2xl font-bold text-gray-700">KES {billing.pricePerClient}</p>
        </div>

        {/* Total Amount */}
        <div className="p-4 bg-green-50 rounded-lg border border-green-100">
          <div className="flex items-center gap-2 text-sm text-green-600 mb-2">
            <DollarSign size={16} />
            Total
          </div>
          <p className="text-2xl font-bold text-green-700">KES {billing.totalAmount}</p>
        </div>
      </div>

      {/* Finalized Info */}
      {isFinalized && billing.finalizedAt && (
        <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg">
          <p className="text-xs text-green-700">
            <span className="font-medium">Finalized on:</span>{' '}
            {new Date(billing.finalizedAt).toLocaleString('en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            })}
          </p>
        </div>
      )}
    </div>
  );
};

export default CurrentBillingCard;