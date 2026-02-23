import PropTypes from 'prop-types';
import { useState } from 'react';
import { CheckCircle, AlertCircle, Edit2, Wallet, Trash2 } from 'lucide-react';
import { Badge } from '../../../../components/ui/Badge';
import { TableHeaderCell, Pagination } from '../../../../components/ui/Table';
import SkeletonTableRows from '../../../../components/ui/Table/SkeletonTableRows';
import ConfirmDialog from '../../../../components/ui/ConfirmDialog';
import GraceStatusBadge from './GraceStatusBadge';
import { formatDate, formatBalance } from '../../../../utils/formatters';

function getRouterStatusBadge(status) {
  const statusLower = status.toLowerCase();
  if (statusLower === 'enabled') {
    return <Badge variant="success" size="sm" icon={<CheckCircle size={12} />}>Enabled</Badge>;
  } else if (statusLower === 'disabled') {
    return <Badge variant="danger" size="sm" icon={<AlertCircle size={12} />}>Disabled</Badge>;
  }
  return <Badge variant="default" size="sm" icon={<AlertCircle size={12} />}>Unknown</Badge>;
}

function getPackageDisplayName(pkg) {
  if (!pkg) return 'No Package';
  return pkg.displayName || pkg.profileName || 'Unknown Package';
}

export default function ClientsTable({ 
  paginatedClients, 
  filteredClients,
  loading, 
  loadingEdit,
  sortField, 
  sortDirection, 
  onSort, 
  currentPage, 
  totalPages, 
  totalItems, 
  itemsPerPage, 
  onPageChange,
  onOpenProfile, 
  onEditClient,
  onDeleteClient
}) {
  const [confirmDelete, setConfirmDelete] = useState(null); // { id, account }
  const [deleting, setDeleting] = useState(false);

  const handleDeleteClick = (e, client) => {
    e.stopPropagation();
    setConfirmDelete({ id: client.id, account: client.account });
  };

  const handleConfirm = async () => {
    const { id } = confirmDelete;
    setDeleting(true);
    try {
      await onDeleteClient(id);
    } finally {
      setDeleting(false);
      setConfirmDelete(null);
    }
  };
  return (
    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <TableHeaderCell sortable sortKey="account" currentSort={sortField} sortDirection={sortDirection} onSort={onSort}>Account</TableHeaderCell>
              <TableHeaderCell sortable sortKey="username" currentSort={sortField} sortDirection={sortDirection} onSort={onSort}>Username</TableHeaderCell>
              <TableHeaderCell sortable sortKey="phone" currentSort={sortField} sortDirection={sortDirection} onSort={onSort}>Phone</TableHeaderCell>
              <TableHeaderCell sortable sortKey="location" currentSort={sortField} sortDirection={sortDirection} onSort={onSort}>Location</TableHeaderCell>
              <TableHeaderCell sortable sortKey="package" currentSort={sortField} sortDirection={sortDirection} onSort={onSort}>Package</TableHeaderCell>
              <TableHeaderCell sortable sortKey="subscriptionStart" currentSort={sortField} sortDirection={sortDirection} onSort={onSort}>Subscription Start</TableHeaderCell>
              <TableHeaderCell sortable sortKey="subscriptionEnd" currentSort={sortField} sortDirection={sortDirection} onSort={onSort}>Subscription End</TableHeaderCell>
              <TableHeaderCell sortable sortKey="creditBalance" currentSort={sortField} sortDirection={sortDirection} onSort={onSort}>Credit Balance</TableHeaderCell>
              <TableHeaderCell>Grace Status</TableHeaderCell>
              <TableHeaderCell sortable sortKey="routerStatus" currentSort={sortField} sortDirection={sortDirection} onSort={onSort}>Router Status</TableHeaderCell>
              <TableHeaderCell>Actions</TableHeaderCell>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {loading ? (
              <SkeletonTableRows rowCount={10} columnCount={10} />
            ) : paginatedClients.length === 0 ? (
              <tr>
                <td colSpan="10" className="px-6 py-12 text-center text-gray-500">
                  {filteredClients.length === 0 ? 
                    'No clients found matching your search.' : 
                    'No clients found. Add a client to get started.'
                  }
                </td>
              </tr>
            ) : (
              paginatedClients.map((client) => (
                <tr 
                  key={client.id} 
                  onClick={() => onOpenProfile(client)}
                  className="hover:bg-gray-50 transition-colors cursor-pointer"
                >
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{client.account}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{client.username || 'N/A'}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{client.phone || 'N/A'}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{client.location || 'N/A'}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      {getPackageDisplayName(client.package)}
                    </div>
                    {client.package && client.package.price > 0 && (
                      <div className="text-xs text-gray-500">
                        KSH {client.package.price.toLocaleString()}
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {client.subscription && client.subscription.length > 0 ? (
                      <div className="text-sm text-gray-900">
                        {formatDate(client.subscription[0].startDate, 'short')}
                      </div>
                    ) : (
                      <div className="text-sm text-gray-500">N/A</div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {client.subscription && client.subscription.length > 0 ? (
                      <div className="text-sm text-gray-900">
                        {formatDate(client.subscription[0].endDate, 'short')}
                      </div>
                    ) : (
                      <div className="text-sm text-gray-500">N/A</div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <span className={`text-sm font-semibold ${
                        client.creditBalance > 0 ? 'text-green-600' : 'text-gray-500'
                      }`}>
                        KSH {formatBalance(client.creditBalance)}
                      </span>
                      {client.creditBalance > 0 && (
                        <Wallet size={14} className="text-green-600" />
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <GraceStatusBadge client={client} />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {getRouterStatusBadge(client.routerStatus)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center gap-3">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onEditClient(client.id);
                        }}
                        disabled={loadingEdit}
                        className="inline-flex items-center gap-1 text-sm text-blue-600 hover:text-blue-800 font-medium disabled:opacity-50"
                      >
                        <Edit2 size={14} />
                        Edit
                      </button>
                      <button
                        onClick={(e) => handleDeleteClick(e, client)}
                        className="inline-flex items-center gap-1 text-sm text-red-500 hover:text-red-700 font-medium"
                      >
                        <Trash2 size={14} />
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={totalItems}
          itemsPerPage={itemsPerPage}
          onPageChange={onPageChange}
        />
      )}

      <ConfirmDialog
        isOpen={!!confirmDelete}
        onConfirm={handleConfirm}
        onCancel={() => setConfirmDelete(null)}
        title="Delete Client?"
        message={`${confirmDelete?.account} will be permanently deleted.\n\nThe PPP secret will be removed from MikroTik. Payment and subscription history is preserved for records.`}
        confirmLabel="Delete Client"
        variant="danger"
        loading={deleting}
      />
    </div>
  );
}

ClientsTable.propTypes = {
  paginatedClients: PropTypes.array.isRequired,
  filteredClients: PropTypes.array.isRequired,
  loading: PropTypes.bool.isRequired,
  loadingEdit: PropTypes.bool.isRequired,
  sortField: PropTypes.string.isRequired,
  sortDirection: PropTypes.string.isRequired,
  onSort: PropTypes.func.isRequired,
  currentPage: PropTypes.number.isRequired,
  totalPages: PropTypes.number.isRequired,
  totalItems: PropTypes.number.isRequired,
  itemsPerPage: PropTypes.number.isRequired,
  onPageChange: PropTypes.func.isRequired,
  onOpenProfile: PropTypes.func.isRequired,
  onEditClient: PropTypes.func.isRequired,
  onDeleteClient: PropTypes.func.isRequired
};
