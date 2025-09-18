import { DataGrid } from '@mui/x-data-grid';
import { Chip, Button } from '@mui/material';

const statusColors = {
  completed: 'bg-green-100 text-green-800',
  pending: 'bg-yellow-100 text-yellow-800',
  failed: 'bg-red-100 text-red-800'
};

export default function TransactionTable({ transactions, onVerify }) {
  const columns = [
    {
      field: 'date',
      headerName: 'Date',
      flex: 1,
      renderCell: (params) => new Date(params.row.date).toLocaleString()
    },
    {
      field: 'amount',
      headerName: 'Amount (KES)',
      flex: 1,
      renderCell: (params) => `KES ${params.row.amount.toLocaleString()}`
    },
    {
      field: 'client',
      headerName: 'Client',
      flex: 1,
      renderCell: (params) => params.row.client?.name || 'N/A'
    },
    {
      field: 'type',
      headerName: 'Type',
      flex: 1,
      renderCell: (params) => (
        <Chip
          label={params.row.isMpesa ? 'M-Pesa' : 'Manual'}
          color={params.row.isMpesa ? 'primary' : 'default'}
        />
      )
    },
    {
      field: 'status',
      headerName: 'Status',
      flex: 1,
      renderCell: (params) => (
        <Chip
          label={params.row.status}
          className={statusColors[params.row.status] || 'bg-gray-100'}
        />
      )
    },
    {
      field: 'actions',
      headerName: 'Actions',
      flex: 1,
      renderCell: (params) => (
        <div className="flex gap-2">
          {params.row.status === 'pending' && (
            <Button 
              size="small" 
              variant="outlined"
              onClick={() => onVerify(params.row)}
            >
              Verify
            </Button>
          )}
          <Button 
            size="small" 
            color="error"
            onClick={() => console.log('Implement delete', params.row.id)}
          >
            Delete
          </Button>
        </div>
      )
    }
  ];

  return (
    <div style={{ height: 600, width: '100%' }}>
      <DataGrid
        rows={transactions}
        columns={columns}
        pageSize={10}
        disableSelectionOnClick
        getRowId={(row) => row.transactionId}
      />
    </div>
  );
}