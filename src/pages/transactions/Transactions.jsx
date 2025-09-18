import { useState, useEffect } from 'react';
import { Button, Dialog } from '@mui/material';
import TransactionService from '../../services/transaction.service';
import TransactionTable from './components/TransactionTable';
import TransactionForm from './components/TransactionForm';

export default function Transactions() {
  const [transactions, setTransactions] = useState([]);
  const [clients, setClients] = useState([]);
  const [openDialog, setOpenDialog] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [txnsRes, clientsRes] = await Promise.all([
        TransactionService.getAll(),
        TransactionService.getClients()
      ]);
      setTransactions(txnsRes.data);
      setClients(clientsRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };

  const handleVerify = async (transaction) => {
    if (window.confirm(`Verify M-Pesa payment ${transaction.reference}?`)) {
      try {
        await TransactionService.confirmMpesa(transaction.transactionId);
        fetchData();
      } catch (error) {
        console.error('Verification failed:', error);
      }
    }
  };

  return (
    <div className="p-4 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Payment Transactions</h1>
        <Button
          variant="contained"
          onClick={() => setOpenDialog(true)}
        >
          Record Manual Payment
        </Button>
      </div>

      <TransactionTable
        transactions={transactions}
        onVerify={handleVerify}
      />

      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
        <TransactionForm
          clients={clients}
          onClose={() => setOpenDialog(false)}
          onSuccess={fetchData}
        />
      </Dialog>
    </div>
  );
}