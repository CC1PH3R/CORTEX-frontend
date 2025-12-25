import { X, History, User, Clock, FileText } from 'lucide-react';

export default function CorrectionHistoryModal({ payment, corrections, onClose }) {
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <History className="text-blue-600" size={24} />
            </div>
            <div>
              <h3 className="text-xl font-semibold text-gray-900">Correction History</h3>
              <p className="text-sm text-gray-600 mt-1">
                M-Pesa Code: <span className="font-mono">{payment.mpesaCode}</span>
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        {/* Payment Info */}
        <div className="p-6 border-b border-gray-200 bg-gray-50">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-gray-600">Amount:</span>
              <span className="ml-2 font-semibold text-gray-900">
                KES {payment.amount.toLocaleString()}
              </span>
            </div>
            <div>
              <span className="text-gray-600">Payer:</span>
              <span className="ml-2 font-medium text-gray-900">{payment.name}</span>
            </div>
            <div>
              <span className="text-gray-600">Original Bill Ref:</span>
              <span className="ml-2 font-mono text-gray-900">{payment.billRefNumber}</span>
            </div>
            <div>
              <span className="text-gray-600">Current Bill Ref:</span>
              <span className="ml-2 font-mono text-green-700 font-semibold">
                {payment.correctedBillRefNumber || payment.billRefNumber}
              </span>
            </div>
          </div>
        </div>

        {/* Corrections Timeline */}
        <div className="p-6">
          <h4 className="text-sm font-medium text-gray-700 mb-4 uppercase tracking-wider">
            Correction Timeline
          </h4>
          
          {corrections.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              No corrections recorded
            </div>
          ) : (
            <div className="space-y-4">
              {corrections.map((correction, index) => (
                <div
                  key={correction.id}
                  className="relative pl-8 pb-6 border-l-2 border-gray-200 last:border-l-0 last:pb-0"
                >
                  {/* Timeline dot */}
                  <div className="absolute left-0 top-1 -translate-x-1/2 w-4 h-4 rounded-full bg-blue-600 border-4 border-white"></div>
                  
                  {/* Correction card */}
                  <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs font-medium rounded">
                          Correction #{corrections.length - index}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-gray-500">
                        <Clock size={14} />
                        {formatDate(correction.correctedAt)}
                      </div>
                    </div>

                    <div className="space-y-3">
                      {/* Change details */}
                      <div className="flex items-center gap-3 text-sm">
                        <span className="text-gray-600">Changed from:</span>
                        <span className="font-mono text-red-600 line-through">
                          {correction.originalBillRefNumber}
                        </span>
                        <span className="text-gray-400">→</span>
                        <span className="font-mono text-green-600 font-semibold">
                          {correction.correctedBillRefNumber}
                        </span>
                      </div>

                      {/* Corrector */}
                      <div className="flex items-center gap-2 text-sm">
                        <User size={14} className="text-gray-400" />
                        <span className="text-gray-600">Corrected by:</span>
                        <span className="font-medium text-gray-900">
                          {correction.corrector.username}
                        </span>
                        <span className="text-gray-400">({correction.corrector.email})</span>
                      </div>

                      {/* Reason */}
                      <div className="bg-gray-50 rounded-lg p-3">
                        <div className="flex items-start gap-2">
                          <FileText size={14} className="text-gray-400 mt-0.5 flex-shrink-0" />
                          <div className="flex-1">
                            <span className="text-xs text-gray-600 font-medium uppercase tracking-wider">
                              Reason
                            </span>
                            <p className="text-sm text-gray-900 mt-1">
                              {correction.reason}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end p-6 border-t border-gray-200 bg-gray-50">
          <button
            onClick={onClose}
            className="px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 font-medium transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}