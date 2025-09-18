import { useState, useEffect } from 'react';
import { TextField, Button, Stack, MenuItem, FormControl, InputLabel, Select } from '@mui/material';

export default function TransactionForm({ clients, onClose, onSuccess }) {
  const [formData, setFormData] = useState({
    clientId: '',
    amount: '',
    reference: '',
    date: new Date().toISOString().split('T')[0]
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await TransactionService.createManual({
        ...formData,
        amount: parseFloat(formData.amount)
      });
      onSuccess();
      onClose();
    } catch (error) {
      console.error('Payment submission error:', error);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="p-4 space-y-4">
      <Stack spacing={3}>
        <FormControl fullWidth>
          <InputLabel>Client</InputLabel>
          <Select
            value={formData.clientId}
            onChange={(e) => setFormData({ ...formData, clientId: e.target.value })}
            required
          >
            {clients.map(client => (
              <MenuItem key={client.id} value={client.id}>
                {client.name} ({client.phone})
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <TextField
          label="Amount (KES)"
          type="number"
          required
          value={formData.amount}
          onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
        />

        <TextField
          label="Reference Number"
          required
          value={formData.reference}
          onChange={(e) => setFormData({ ...formData, reference: e.target.value })}
        />

        <TextField
          label="Payment Date"
          type="date"
          value={formData.date}
          onChange={(e) => setFormData({ ...formData, date: e.target.value })}
          InputLabelProps={{ shrink: true }}
        />

        <div className="flex justify-end space-x-2">
          <Button variant="outlined" onClick={onClose}>Cancel</Button>
          <Button variant="contained" type="submit">
            Record Payment
          </Button>
        </div>
      </Stack>
    </form>
  );
}