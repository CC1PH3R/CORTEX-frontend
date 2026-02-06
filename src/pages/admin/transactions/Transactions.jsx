import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import TransactionService from '../../../services/admin/transaction.service';
import TransactionTable from './components/TransactionTable';
import FixPaymentModal from './components/FixPaymentModal';
import CorrectionHistoryModal from './components/CorrectionHistoryModal';
import ManualPaymentModal from './components/ManualPaymentModal';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import { RefreshCw, AlertCircle, Plus } from 'lucide-react';

export default function Transactions() {
  const [searchParams] = useSearchParams();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reconciling, setReconciling] = useState(false);
  
  // Modal states
  const [fixModalOpen, setFixModalOpen] = useState(false);
  const [historyModalOpen, setHistoryModalOpen] = useState(false);
  const [manualModalOpen, setManualModalOpen] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [correctionHistory, setCorrectionHistory] = useState([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const response = await TransactionService.getAll();
      setTransactions(response.data || []);
    } catch (error) {
      console.error('Error fetching transactions:', error);
      toast.error('Failed to load transactions');
    } finally {
      setLoading(false);
    }
  };

  const handleReconcile = async () => {
    const loadingToast = toast.loading('Reconciling pending payments...');
    setReconciling(true);
    
    try {
      const response = await TransactionService.triggerReconciliation();
      
      toast.success(
        `Reconciliation completed: ${response.data.succeeded} succeeded, ${response.data.failed} failed`,
        { id: loadingToast, duration: 5000 }
      );
      
      // Refresh data
      await fetchData();
      
    } catch (error) {
      console.error('Reconciliation error:', error);
      toast.error('Reconciliation failed', { id: loadingToast });
    } finally {
      setReconciling(false);
    }
  };

  const handleFixPayment = (payment) => {
    setSelectedPayment(payment);
    setFixModalOpen(true);
  };

  const handleSubmitCorrection = async (correctedBillRef, reason) => {
    const loadingToast = toast.loading('Applying correction...');
    
    try {
      await TransactionService.correctPayment(
        selectedPayment.id,
        correctedBillRef,
        reason
      );
      
      toast.success('Payment corrected! Processing...', { id: loadingToast });
      
      // Close modal
      setFixModalOpen(false);
      setSelectedPayment(null);
      
      // Wait a moment for user to see success message
      setTimeout(async () => {
        // Auto-trigger reconciliation
        const reconToast = toast.loading('Reconciling corrected payment...');
        try {
          await TransactionService.triggerReconciliation();
          toast.success('Payment reconciled successfully!', { id: reconToast });
        } catch {
          toast.error('Auto-reconciliation failed. Use manual reconcile button.', { id: reconToast });
        }
        
        // Refresh data
        await fetchData();
      }, 1000);
      
    } catch (error) {
      console.error('Correction error:', error);
      toast.error(error.response?.data?.error || 'Failed to correct payment', { id: loadingToast });
    }
  };

  const handleViewHistory = async (payment) => {
    setSelectedPayment(payment);
    
    try {
      const response = await TransactionService.getCorrectionHistory(payment.id);
      setCorrectionHistory(response.data || []);
      setHistoryModalOpen(true);
    } catch (error) {
      console.error('Failed to fetch history:', error);
      toast.error('Failed to load correction history');
    }
  };

  const handleManualPayment = async (paymentData) => {
    const loadingToast = toast.loading('Creating payment...');
    
    try {
      await TransactionService.createManualPayment(paymentData);
      
      toast.success('Payment created! It will be processed in the next reconciliation.', { 
        id: loadingToast,
        duration: 5000 
      });
      
      setManualModalOpen(false);
      
      // Refresh data
      await fetchData();
      
    } catch (error) {
      console.error('Manual payment error:', error);
      toast.error(error.response?.data?.error || 'Failed to create payment', { id: loadingToast });
    }
  };

  const stuckCount = transactions.filter(t => t.status === 'STUCK').length;
  const pendingCount = transactions.filter(t => t.status === 'PENDING').length;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <LoadingSpinner size="lg" text="Loading transactions..." />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Payment Transactions</h1>
          <p className="text-sm text-gray-600 mt-1">
            Manage and track all payment transactions
          </p>
        </div>
        
        <div className="flex items-center gap-3">
          {/* Manual Entry Button */}
          <button
            onClick={() => setManualModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium"
          >
            <Plus size={18} />
            Add Payment
          </button>

          {/* Reconcile Button */}
          <button
            onClick={handleReconcile}
            disabled={reconciling || pendingCount === 0}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
          >
            <RefreshCw size={18} className={reconciling ? 'animate-spin' : ''} />
            {reconciling ? 'Reconciling...' : `Reconcile Now (${pendingCount})`}
          </button>
        </div>
      </div>

      {/* Alert for stuck payments */}
      {stuckCount > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center gap-3">
            <AlertCircle className="text-red-600 flex-shrink-0" size={20} />
            <div className="flex-1">
              <h3 className="text-sm font-semibold text-red-900">
                {stuckCount} Stuck Payment{stuckCount !== 1 ? 's' : ''} Require Attention
              </h3>
              <p className="text-sm text-red-700 mt-1">
                These payments couldn't match any client account. Click "Fix" to correct the bill reference number.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Table */}
      <TransactionTable
        transactions={transactions}
        onFixPayment={handleFixPayment}
        onViewHistory={handleViewHistory}
        initialFilter={searchParams.get('filter')}
      />

      {/* Fix Payment Modal */}
      {fixModalOpen && selectedPayment && (
        <FixPaymentModal
          payment={selectedPayment}
          onClose={() => {
            setFixModalOpen(false);
            setSelectedPayment(null);
          }}
          onSubmit={handleSubmitCorrection}
        />
      )}

      {/* Correction History Modal */}
      {historyModalOpen && selectedPayment && (
        <CorrectionHistoryModal
          payment={selectedPayment}
          corrections={correctionHistory}
          onClose={() => {
            setHistoryModalOpen(false);
            setSelectedPayment(null);
            setCorrectionHistory([]);
          }}
        />
      )}

      {/* Manual Payment Modal */}
      {manualModalOpen && (
        <ManualPaymentModal
          onClose={() => setManualModalOpen(false)}
          onSubmit={handleManualPayment}
        />
      )}
    </div>
  );
}