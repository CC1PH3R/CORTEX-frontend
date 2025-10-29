import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import TransactionService from '../../services/transaction.service';
import TransactionTable from './components/TransactionTable';
import LoadingSpinner from '../../components/ui/LoadingSpinner';

export default function Transactions() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [txnsRes] = await Promise.all([
        TransactionService.getAll(),
      ]);
      setTransactions(txnsRes.data || []);
      toast.success('Transactions loaded successfully');
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Failed to load transactions');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <LoadingSpinner size="lg" text="Loading transactions..." />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Payment Transactions</h1>
          <p className="text-sm text-gray-600 mt-1">
            Manage and track all payment transactions
          </p>
        </div>
      </div>

      <TransactionTable
        transactions={transactions}
      />
    </div>
  );
}