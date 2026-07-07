import { History, User, Clock, FileText } from 'lucide-react';
import { Modal, ModalHeader, ModalBody, ModalFooter } from '../../../../components/ui/Modal';
import { Button } from '../../../../components/ui/Button';
import { formatDate, formatCurrency } from '@/utils/formatters';
import type { Payment, PaymentCorrection } from '../../../../types/models';

type PaymentForHistory = Pick<Payment, 'mpesaCode' | 'amount' | 'name' | 'billRefNumber' | 'correctedBillRefNumber'>;
type PaymentCorrectionWithUser = PaymentCorrection & { corrector?: { username: string; email: string } };

export default function CorrectionHistoryModal({ isOpen, payment, corrections = [], onClose }: { isOpen: boolean; payment?: PaymentForHistory | null; corrections?: PaymentCorrectionWithUser[]; onClose: () => void }) {
  if (!isOpen || !payment) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="lg">
      <ModalHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-100 rounded-lg">
            <History className="text-blue-600" size={24} />
          </div>
          <div>
            <h3 className="text-xl font-semibold text-gray-900 dark:text-slate-100">Correction History</h3>
            <p className="text-sm text-gray-600 dark:text-slate-400 mt-1">
              M-Pesa Code: <span className="font-mono">{payment.mpesaCode}</span>
            </p>
          </div>
        </div>
      </ModalHeader>
      <ModalBody>

        {/* Payment Info */}
        <div className="p-6 border-b border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-900/50">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-gray-600 dark:text-slate-400">Amount:</span>
              <span className="ml-2 font-semibold text-gray-900 dark:text-slate-100">
                {formatCurrency(payment.amount)}
              </span>
            </div>
            <div>
              <span className="text-gray-600 dark:text-slate-400">Payer:</span>
              <span className="ml-2 font-medium text-gray-900 dark:text-slate-100">{payment.name}</span>
            </div>
            <div>
              <span className="text-gray-600 dark:text-slate-400">Original Bill Ref:</span>
              <span className="ml-2 font-mono text-gray-900 dark:text-slate-100">{payment.billRefNumber}</span>
            </div>
            <div>
              <span className="text-gray-600 dark:text-slate-400">Current Bill Ref:</span>
              <span className="ml-2 font-mono text-green-700 font-semibold">
                {payment.correctedBillRefNumber || payment.billRefNumber}
              </span>
            </div>
          </div>
        </div>

        {/* Corrections Timeline */}
        <div className="p-6">
          <h4 className="text-sm font-medium text-gray-700 dark:text-slate-300 mb-4 uppercase tracking-wider">
            Correction Timeline
          </h4>
          
          {corrections.length === 0 ? (
            <div className="text-center py-8 text-gray-500 dark:text-slate-400">
              No corrections recorded
            </div>
          ) : (
            <div className="space-y-4">
              {corrections.map((correction, index: number) => (
                <div
                  key={correction.id}
                  className="relative pl-8 pb-6 border-l-2 border-gray-200 dark:border-slate-700 last:border-l-0 last:pb-0"
                >
                  {/* Timeline dot */}
                  <div className="absolute left-0 top-1 -translate-x-1/2 w-4 h-4 rounded-full bg-blue-600 border-4 border-white"></div>
                  
                  {/* Correction card */}
                  <div className="bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-lg p-4 shadow-sm">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs font-medium rounded">
                          Correction #{corrections.length - index}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-slate-400">
                        <Clock size={14} />
                        {formatDate(correction.correctedAt, 'timestamp')}
                      </div>
                    </div>

                    <div className="space-y-3">
                      {/* Change details */}
                      <div className="flex items-center gap-3 text-sm">
                        <span className="text-gray-600 dark:text-slate-400">Changed from:</span>
                        <span className="font-mono text-red-600 line-through">
                          {correction.originalBillRefNumber}
                        </span>
                        <span className="text-gray-400 dark:text-slate-500">→</span>
                        <span className="font-mono text-green-600 font-semibold">
                          {correction.correctedBillRefNumber}
                        </span>
                      </div>

                      {/* Corrector */}
                      <div className="flex items-center gap-2 text-sm">
                        <User size={14} className="text-gray-400 dark:text-slate-500" />
                        <span className="text-gray-600 dark:text-slate-400">Corrected by:</span>
                        <span className="font-medium text-gray-900 dark:text-slate-100">
                          {correction.corrector?.username || 'System'}
                        </span>
                        {correction.corrector?.email && <span className="text-gray-400 dark:text-slate-500">({correction.corrector.email})</span>}
                      </div>

                      {/* Reason */}
                      <div className="bg-gray-50 dark:bg-slate-900/50 rounded-lg p-3">
                        <div className="flex items-start gap-2">
                          <FileText size={14} className="text-gray-400 dark:text-slate-500 mt-0.5 flex-shrink-0" />
                          <div className="flex-1">
                            <span className="text-xs text-gray-600 dark:text-slate-400 font-medium uppercase tracking-wider">
                              Reason
                            </span>
                            <p className="text-sm text-gray-900 dark:text-slate-100 mt-1">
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

      </ModalBody>
      <ModalFooter>
        <Button variant="secondary" onClick={onClose}>Close</Button>
      </ModalFooter>
    </Modal>
  );
}
