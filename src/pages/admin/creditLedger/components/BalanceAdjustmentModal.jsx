import { useState } from 'react';
import { X, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import CreditLedgerService from '../../../../services/admin/creditLedger.service';

export default function BalanceAdjustmentModal({ clientId, clientName, currentBalance, onClose, onSuccess }) {
  const [formData, setFormData] = useState({
    adjustmentType: 'add',
    amount: '',
    reason: ''
  });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validation
    if (!formData.amount || parseFloat(formData.amount) <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }

    if (!formData.reason.trim()) {
      toast.error('Please provide a reason for the adjustment');
      return;
    }

    const adjustmentAmount = formData.adjustmentType === 'add' 
      ? parseFloat(formData.amount)
      : -parseFloat(formData.amount);

    // Check if deduction would result in negative balance
    if (adjustmentAmount < 0 && currentBalance + adjustmentAmount < 0) {
      toast.error('Adjustment would result in negative balance');
      return;
    }

    setSubmitting(true);
    const loadingToast = toast.loading('Processing adjustment...');

    try {
      await CreditLedgerService.adjustBalance(clientId, adjustmentAmount, formData.reason);
      toast.success('Balance adjusted successfully', { id: loadingToast });
      onSuccess();
    } catch (error) {
      console.error('Balance adjustment error:', error);
      toast.error(error.response?.data?.error || 'Failed to adjust balance', { id: loadingToast });
    } finally {
      setSubmitting(false);
    }
  };

  const calculateNewBalance = () => {
    if (!formData.amount || parseFloat(formData.amount) <= 0) {
      return currentBalance;
    }

    const adjustmentAmount = formData.adjustmentType === 'add' 
      ? parseFloat(formData.amount)
      : -parseFloat(formData.amount);

    return currentBalance + adjustmentAmount;
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Adjust Balance</h2>
            <p className="text-sm text-gray-600 mt-1">{clientName}</p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        {/* Current Balance Info */}
        <div className="p-6 bg-gray-50 border-b border-gray-200">
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">Current Balance:</span>
            <span className="text-lg font-bold text-gray-900">
              KES {currentBalance.toFixed(2)}
            </span>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Adjustment Type */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Adjustment Type <span className="text-red-500">*</span>
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setFormData({ ...formData, adjustmentType: 'add' })}
                className={`px-4 py-2 rounded-lg border-2 font-medium transition-colors ${
                  formData.adjustmentType === 'add'
                    ? 'border-green-600 bg-green-50 text-green-700'
                    : 'border-gray-300 bg-white text-gray-700 hover:border-gray-400'
                }`}
              >
                Add Credit
              </button>
              <button
                type="button"
                onClick={() => setFormData({ ...formData, adjustmentType: 'deduct' })}
                className={`px-4 py-2 rounded-lg border-2 font-medium transition-colors ${
                  formData.adjustmentType === 'deduct'
                    ? 'border-red-600 bg-red-50 text-red-700'
                    : 'border-gray-300 bg-white text-gray-700 hover:border-gray-400'
                }`}
              >
                Deduct Credit
              </button>
            </div>
          </div>

          {/* Amount */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Amount (KES) <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              min="0.01"
              step="0.01"
              required
              value={formData.amount}
              onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
              placeholder="Enter amount"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* Reason */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Reason for Adjustment <span className="text-red-500">*</span>
            </label>
            <textarea
              required
              value={formData.reason}
              onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
              placeholder="E.g., Compensation for service disruption, Correction of billing error"
              rows="3"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
            />
          </div>

          {/* Preview New Balance */}
          {formData.amount && parseFloat(formData.amount) > 0 && (
            <div className={`p-3 rounded-lg border ${
              calculateNewBalance() < 0
                ? 'bg-red-50 border-red-200'
                : 'bg-blue-50 border-blue-200'
            }`}>
              <div className="flex items-start gap-2">
                {calculateNewBalance() < 0 && (
                  <AlertCircle size={16} className="text-red-600 mt-0.5" />
                )}
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900">
                    New Balance: KES {calculateNewBalance().toFixed(2)}
                  </p>
                  {calculateNewBalance() < 0 && (
                    <p className="text-xs text-red-600 mt-1">
                      Warning: Negative balance not allowed
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Warning */}
          <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
            <p className="text-xs text-yellow-800">
              <strong>Note:</strong> This action will be logged in the audit trail with your admin ID. 
              Ensure the reason is clear and accurate.
            </p>
          </div>

          {/* Form Actions */}
          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || calculateNewBalance() < 0}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting ? 'Processing...' : 'Confirm Adjustment'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}