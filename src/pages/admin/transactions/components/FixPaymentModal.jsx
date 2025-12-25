import { useState, useEffect } from 'react';
import { X, AlertCircle, CheckCircle, Search, User, Package, Phone } from 'lucide-react';
import ClientService from '../../../../services/admin/client.service';

export default function FixPaymentModal({ payment, onClose, onSubmit }) {
  const [correctedBillRef, setCorrectedBillRef] = useState('');
  const [reason, setReason] = useState('');
  const [clientPreview, setClientPreview] = useState(null);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState('');

  // Auto-search when user types (debounced)
  useEffect(() => {
    if (correctedBillRef.length < 3) {
      setClientPreview(null);
      return;
    }

    const timer = setTimeout(async () => {
      await searchClient(correctedBillRef);
    }, 500);

    return () => clearTimeout(timer);
  }, [correctedBillRef]);

  const searchClient = async (account) => {
    setSearching(true);
    setError('');
    try {
      const response = await ClientService.searchByAccount(account);
      const clients = response.data || [];
      
      // Find exact match
      const exactMatch = clients.find(c => 
        c.account.toUpperCase() === account.toUpperCase()
      );

      if (exactMatch) {
        setClientPreview(exactMatch);
        setError('');
      } else {
        setClientPreview(null);
        setError(`No client found with account: ${account}`);
      }
    } catch (err) {
      setClientPreview(null);
      setError('Failed to search client');
    } finally {
      setSearching(false);
    }
  };

  const handleSubmit = () => {
    if (!correctedBillRef.trim()) {
      setError('Please enter the correct bill reference');
      return;
    }

    if (!reason.trim() || reason.length < 10) {
      setError('Please provide a reason (at least 10 characters)');
      return;
    }

    if (!clientPreview) {
      setError('Client not found. Please verify the account number.');
      return;
    }

    onSubmit(correctedBillRef.trim().toUpperCase(), reason.trim());
  };

  return (
    <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div>
            <h3 className="text-xl font-semibold text-gray-900">Fix Stuck Payment</h3>
            <p className="text-sm text-gray-600 mt-1">
              Correct the bill reference number to match the correct client
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Payment Details */}
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="text-red-600 flex-shrink-0 mt-0.5" size={20} />
              <div className="flex-1">
                <h4 className="font-medium text-red-900 mb-2">Current Payment Details</h4>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <span className="text-red-700 font-medium">M-Pesa Code:</span>
                    <span className="text-red-900 ml-2 font-mono">{payment.mpesaCode}</span>
                  </div>
                  <div>
                    <span className="text-red-700 font-medium">Amount:</span>
                    <span className="text-red-900 ml-2">KES {payment.amount.toLocaleString()}</span>
                  </div>
                  <div>
                    <span className="text-red-700 font-medium">Wrong Bill Ref:</span>
                    <span className="text-red-900 ml-2 font-mono line-through">{payment.billRefNumber}</span>
                  </div>
                  <div>
                    <span className="text-red-700 font-medium">Payer:</span>
                    <span className="text-red-900 ml-2">{payment.name}</span>
                  </div>
                  {payment.phone && (
                    <div className="col-span-2">
                      <span className="text-red-700 font-medium">Phone:</span>
                      <span className="text-red-900 ml-2">{payment.phone}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Corrected Bill Reference Input */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Correct Bill Reference <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <input
                type="text"
                value={correctedBillRef}
                onChange={(e) => setCorrectedBillRef(e.target.value.toUpperCase())}
                placeholder="e.g., ACC0001"
                className="w-full px-4 py-2 pr-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent uppercase font-mono"
              />
              {searching && (
                <div className="absolute right-3 top-1/2 -translate-y-1/2">
                  <div className="animate-spin rounded-full h-5 w-5 border-2 border-blue-500 border-t-transparent"></div>
                </div>
              )}
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Type to search and preview the client details
            </p>
          </div>

          {/* Client Preview */}
          {clientPreview && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <CheckCircle className="text-green-600 flex-shrink-0 mt-0.5" size={20} />
                <div className="flex-1">
                  <h4 className="font-medium text-green-900 mb-3">✓ Client Found</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2">
                      <User size={16} className="text-green-700" />
                      <span className="text-green-700 font-medium">Account:</span>
                      <span className="text-green-900 font-mono">{clientPreview.account}</span>
                    </div>
                    {clientPreview.username && (
                      <div className="flex items-center gap-2">
                        <User size={16} className="text-green-700" />
                        <span className="text-green-700 font-medium">Username:</span>
                        <span className="text-green-900">{clientPreview.username}</span>
                      </div>
                    )}
                    {clientPreview.phone && (
                      <div className="flex items-center gap-2">
                        <Phone size={16} className="text-green-700" />
                        <span className="text-green-700 font-medium">Phone:</span>
                        <span className="text-green-900">{clientPreview.phone}</span>
                      </div>
                    )}
                    {clientPreview.package && (
                      <div className="flex items-center gap-2">
                        <Package size={16} className="text-green-700" />
                        <span className="text-green-700 font-medium">Package:</span>
                        <span className="text-green-900">
                          {clientPreview.package.displayName || clientPreview.package.profileName}
                        </span>
                      </div>
                    )}
                    <div className="flex items-center gap-2">
                      <span className="text-green-700 font-medium">Credit Balance:</span>
                      <span className="text-green-900">KES {clientPreview.creditBalance.toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <div className="flex items-center gap-2 text-yellow-800">
                <AlertCircle size={18} />
                <span className="text-sm">{error}</span>
              </div>
            </div>
          )}

          {/* Reason Input */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Reason for Correction <span className="text-red-500">*</span>
            </label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g., Client entered wrong account number in M-Pesa."
              rows={3}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
            />
            <p className="text-xs text-gray-500 mt-1">
              Minimum 10 characters. This will be logged for audit purposes.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-200 bg-gray-50">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-700 hover:text-gray-900 font-medium transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={!clientPreview || !reason.trim() || reason.length < 10}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium transition-colors"
          >
            Confirm Correction
          </button>
        </div>
      </div>
    </div>
  );
}