import { useState, useEffect } from 'react';
import { AlertCircle, CheckCircle, User, Package, Phone } from 'lucide-react';
import ClientService from '@/services/admin/client.service';
import { Modal, ModalHeader, ModalBody, ModalFooter } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { FormField } from '@/components/ui/Form';
import { formatCurrency } from '@/utils/formatters';
import type { Client, Payment } from '@/types/models';

type PaymentForFix = Pick<Payment, 'id' | 'mpesaCode' | 'amount' | 'name' | 'billRefNumber' | 'phone'>;
type PreviewClient = Client & { package?: { displayName?: string | null; profileName?: string } | null };

export default function FixPaymentModal({ isOpen, payment, onClose, onSubmit, onClear }: { isOpen: boolean; payment?: PaymentForFix | null; onClose: () => void; onSubmit: (billRef: string, reason: string) => Promise<void>; onClear: (reason: string) => Promise<void> }) {
  const [correctedBillRef, setCorrectedBillRef] = useState('');
  const [reason, setReason] = useState('');
  const [clientPreview, setClientPreview] = useState<PreviewClient | null>(null);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState<'clear' | 'correct' | null>(null);

  useEffect(() => {
    if (isOpen) {
      setCorrectedBillRef('');
      setReason('');
      setClientPreview(null);
      setError('');
      setBusy(null);
    }
  }, [isOpen, payment?.id]);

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

  const searchClient = async (account: string) => {
    setSearching(true);
    setError('');
    try {
      const response = await ClientService.searchByAccount(account);
      const clients = (response.data as PreviewClient[]) || [];
      
      // Find exact match
      const exactMatch = clients.find((c) => 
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

  if (!isOpen || !payment) return null;

  const handleSubmit = async () => {
    if (busy) return;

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

    setBusy('correct');
    try {
      await onSubmit(correctedBillRef.trim().toUpperCase(), reason.trim());
    } finally {
      setBusy(null);
    }
  };

  const handleClear = async () => {
    if (busy) return;

    if (!reason.trim() || reason.length < 10) {
      setError('Please provide a reason (at least 10 characters)');
      return;
    }

    setBusy('clear');
    try {
      await onClear(reason.trim());
    } finally {
      setBusy(null);
    }
  };

  const reasonReady = reason.trim().length >= 10;

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="md">
      <ModalHeader>
        <div>
          <h3 className="text-xl font-semibold text-gray-900 dark:text-slate-100">Fix Stuck Payment</h3>
          <p className="text-sm text-gray-600 dark:text-slate-400 mt-1">
            Correct the bill reference number to match the correct client
          </p>
        </div>
      </ModalHeader>
      <ModalBody>
        <div className="space-y-6">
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
                    <span className="text-red-900 ml-2">{formatCurrency(payment.amount)}</span>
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
          <FormField
            label="Correct Bill Reference"
            required
            helperText="Type to search and preview the client details"
          >
            <div className="relative">
              <input
                type="text"
                value={correctedBillRef}
                onChange={(e) => setCorrectedBillRef(e.target.value.toUpperCase())}
                placeholder="e.g., ACC0001"
                className="bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 w-full px-4 py-2 pr-10 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent uppercase font-mono"
              />
              {searching && (
                <div className="absolute right-3 top-1/2 -translate-y-1/2">
                  <LoadingSpinner size="sm" />
                </div>
              )}
            </div>
          </FormField>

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
                      <span className="text-green-900">{formatCurrency(clientPreview.creditBalance)}</span>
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
          <FormField
            label="Reason for Correction"
            required
            helperText="Minimum 10 characters. This will be logged for audit purposes. Clear stuck leaves this payment on file and does not apply it to an account."
          >
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g., Client entered wrong account number in M-Pesa."
              rows={3}
              className="bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 w-full px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
            />
          </FormField>
        </div>
      </ModalBody>
      <ModalFooter>
        <Button variant="outline" onClick={onClose} disabled={busy !== null}>Cancel</Button>
        <Button
          variant="secondary"
          onClick={handleClear}
          disabled={!reasonReady || busy !== null}
          loading={busy === 'clear'}
        >
          Clear stuck
        </Button>
        <Button
          variant="primary"
          onClick={handleSubmit}
          disabled={!clientPreview || !reasonReady || busy !== null}
          loading={busy === 'correct'}
        >
          Confirm Correction
        </Button>
      </ModalFooter>
    </Modal>
  );
}
