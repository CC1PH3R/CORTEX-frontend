import { useState } from 'react';
import { AlertCircle } from 'lucide-react';
import CreditLedgerService from '../../../../services/admin/creditLedger.service';
import { Modal, ModalHeader, ModalBody, ModalFooter } from '../../../../components/ui/Modal';
import { FormField, Input, Textarea } from '../../../../components/ui/Form';
import { Button } from '../../../../components/ui/Button';
import useToast from '@/hooks/useToast';
import { formatCurrency } from '@/utils';

export default function BalanceAdjustmentModal({ clientId, clientName, currentBalance, onClose, onSuccess }: { clientId: number; clientName?: string; currentBalance: number; onClose: () => void; onSuccess: () => Promise<void> }) {
  const [formData, setFormData] = useState({ amount: '', reason: '' });
  const [submitting, setSubmitting] = useState(false);
  const toast = useToast();

  const set = (field: string, value: string) => setFormData(prev => ({ ...prev, [field]: value }));

  const newBalance = () => {
    const amt = parseFloat(formData.amount);
    if (!amt || amt <= 0) return currentBalance;
    return currentBalance - amt;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(formData.amount);

    if (!amt || amt <= 0) { toast.error('Please enter a valid amount'); return; }
    if (!formData.reason.trim()) { toast.error('Please provide a reason for the deduction'); return; }
    if (formData.reason.trim().length < 10) { toast.error('Reason must be at least 10 characters for audit purposes'); return; }

    const adjustmentAmount = -amt;

    if (currentBalance + adjustmentAmount < 0) {
      toast.error('Deduction would result in negative balance');
      return;
    }

    setSubmitting(true);
    try {
      await toast.promise(
        CreditLedgerService.adjustBalance(clientId, adjustmentAmount, formData.reason),
        { loading: 'Processing deduction...', success: 'Balance deducted successfully', error: 'Failed to deduct balance' }
      );
      onSuccess();
    } catch (err) {
      console.error('Failed to adjust balance', err);
    } finally {
      setSubmitting(false);
    }
  };

  const calculated = newBalance();
  const willBeNegative = calculated < 0;

  return (
    <Modal isOpen={true} onClose={onClose} size="sm">
      <ModalHeader>
        <div>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-slate-100">Deduct Balance</h2>
          {clientName && <p className="text-sm text-gray-500 dark:text-slate-400 mt-0.5">{clientName}</p>}
        </div>
      </ModalHeader>

      <div className="px-6 py-3 bg-gray-50 dark:bg-slate-900/50 border-b border-gray-200 dark:border-slate-700 flex justify-between items-center">
        <span className="text-sm text-gray-600 dark:text-slate-400">Current Balance</span>
        <span className="text-base font-bold text-gray-900 dark:text-slate-100">{formatCurrency(currentBalance)}</span>
      </div>

      <ModalBody>
        <form id="balance-adjustment-form" onSubmit={handleSubmit} className="space-y-4">
          {/* Amount */}
          <FormField label="Amount to Deduct (KSH)" required>
            <Input
              type="number"
              min="0.01"
              step="0.01"
              value={formData.amount}
              onChange={(e) => set('amount', e.target.value)}
              placeholder="Enter amount to deduct"
              hasError={willBeNegative}
              required
            />
          </FormField>

          {/* Reason */}
          <FormField label="Reason for Deduction" required>
            <Textarea
              rows={3}
              value={formData.reason}
              onChange={(e) => set('reason', e.target.value)}
              placeholder="Provide detailed reason (minimum 10 characters) - e.g., Installation fee correction, double payment refund, service charge adjustment"
              required
              minLength={10}
            />
          </FormField>

          {/* New balance preview */}
          {formData.amount && parseFloat(formData.amount) > 0 && (
            <div className={`flex items-start gap-2 p-3 rounded-lg border text-sm ${
              willBeNegative ? 'bg-red-50 border-red-200 text-red-800' : 'bg-blue-50 border-blue-200 text-blue-800'
            }`}>
              {willBeNegative && <AlertCircle size={15} className="mt-0.5 shrink-0" />}
              <div>
                <p className="font-medium">New Balance: {formatCurrency(calculated)}</p>
                {willBeNegative && <p className="text-xs mt-0.5">Deduction would result in negative balance</p>}
              </div>
            </div>
          )}

          {/* Audit note */}
          <p className="text-xs text-gray-400 dark:text-slate-500">
            This deduction will be logged in the audit trail. Reason must be at least 10 characters for compliance.
          </p>
        </form>
      </ModalBody>

      <ModalFooter>
        <Button variant="ghost" onClick={onClose} disabled={submitting}>Cancel</Button>
        <Button
          type="submit"
          form="balance-adjustment-form"
          disabled={submitting || willBeNegative}
          loading={submitting}
        >
          Confirm Deduction
        </Button>
      </ModalFooter>
    </Modal>
  );
}
