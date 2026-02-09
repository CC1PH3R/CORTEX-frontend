import { useState, useMemo, useEffect } from 'react';
import { Search, CheckCircle, Clock, Wallet, AlertCircle, Wrench, ArrowUpDown, ChevronLeft, ChevronRight, History } from 'lucide-react';

const ITEMS_PER_PAGE = 50;

export default function TransactionTable({ transactions, onFixPayment, onViewHistory, initialFilter }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [sortConfig, setSortConfig] = useState({ key: 'createdAt', direction: 'desc' });
  const [activeTab, setActiveTab] = useState('all'); // all, completed, pending, stuck

  // Set/Update active tab based on initialFilter prop (e.g., query parameter)
  useEffect(() => {
    const validTabs = new Set(['all', 'completed', 'pending', 'stuck']);

    if (!initialFilter) {
      // Reset to default when filter is cleared or undefined
      setActiveTab('all');
      return;
    }

    if (validTabs.has(initialFilter)) {
      setActiveTab(initialFilter);
    }
  }, [initialFilter]);

  // Calculate tab counts
  const tabCounts = useMemo(() => {
    return {
      all: transactions.length,
      completed: transactions.filter(t => t.status === 'COMPLETED').length,
      applied: transactions.filter(t => t.status === 'APPLIED_TO_CREDIT').length,
      pending: transactions.filter(t => t.status === 'PENDING').length,
      stuck: transactions.filter(t => t.status === 'STUCK').length
    };
  }, [transactions]);

  // Filter by active tab
  const filteredByTab = useMemo(() => {
    switch (activeTab) {
      case 'completed':
        return transactions.filter(t => t.status === 'COMPLETED' || t.status === 'APPLIED_TO_CREDIT');
      case 'pending':
        return transactions.filter(t => t.status === 'PENDING');
      case 'stuck':
        return transactions.filter(t => t.status === 'STUCK');
      default:
        return transactions;
    }
  }, [transactions, activeTab]);

  // Filter by search query
  const filteredTransactions = useMemo(() => {
    if (!searchQuery.trim()) return filteredByTab;

    const query = searchQuery.toLowerCase();
    return filteredByTab.filter(txn => 
      txn.mpesaCode?.toLowerCase().includes(query) ||
      txn.phone?.toLowerCase().includes(query) ||
      txn.billRefNumber?.toLowerCase().includes(query) ||
      txn.correctedBillRefNumber?.toLowerCase().includes(query) ||
      txn.name?.toLowerCase().includes(query) ||
      txn.status?.toLowerCase().includes(query)
    );
  }, [filteredByTab, searchQuery]);

  // Sort transactions
  const sortedTransactions = useMemo(() => {
    const sorted = [...filteredTransactions];
    
    sorted.sort((a, b) => {
      let aValue = a[sortConfig.key];
      let bValue = b[sortConfig.key];

      if (sortConfig.key === 'createdAt') {
        aValue = new Date(aValue).getTime();
        bValue = new Date(bValue).getTime();
      }

      if (sortConfig.key === 'amount') {
        aValue = parseFloat(aValue) || 0;
        bValue = parseFloat(bValue) || 0;
      }

      if (aValue < bValue) {
        return sortConfig.direction === 'asc' ? -1 : 1;
      }
      if (aValue > bValue) {
        return sortConfig.direction === 'asc' ? 1 : -1;
      }
      return 0;
    });

    return sorted;
  }, [filteredTransactions, sortConfig]);

  // Paginate
  const paginatedTransactions = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return sortedTransactions.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [sortedTransactions, currentPage]);

  const totalPages = Math.ceil(sortedTransactions.length / ITEMS_PER_PAGE);

  const handleSort = (key) => {
    setSortConfig(prevConfig => ({
      key,
      direction: prevConfig.key === key && prevConfig.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'COMPLETED':
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
            <CheckCircle size={14} />
            Completed
          </span>
        );
      case 'APPLIED_TO_CREDIT':
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
            <Wallet size={14} />
            Applied to Credit
          </span>
        );
      case 'PENDING':
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
            <Clock size={14} />
            Pending
          </span>
        );
      case 'STUCK':
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
            <AlertCircle size={14} />
            Stuck
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
            {status}
          </span>
        );
    }
  };

  const SortableHeader = ({ label, sortKey }) => (
    <button
      onClick={() => handleSort(sortKey)}
      className="flex items-center gap-1 hover:text-blue-600 transition-colors"
    >
      {label}
      <ArrowUpDown size={14} className={
        sortConfig.key === sortKey ? 'text-blue-600' : 'text-gray-400'
      } />
    </button>
  );

  const tabs = [
    { id: 'all', label: 'All', count: tabCounts.all },
    { id: 'completed', label: 'Completed', count: tabCounts.completed + tabCounts.applied },
    { id: 'pending', label: 'Pending', count: tabCounts.pending },
    { id: 'stuck', label: 'Stuck', count: tabCounts.stuck, alert: true }
  ];

  return (
    <div className="bg-white rounded-lg shadow">
      {/* Tabs */}
      <div className="border-b border-gray-200">
        <div className="flex gap-6 px-6">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id);
                setCurrentPage(1);
              }}
              className={`
                py-4 px-2 border-b-2 font-medium text-sm transition-colors relative
                ${activeTab === tab.id 
                  ? 'border-blue-600 text-blue-600' 
                  : 'border-transparent text-gray-600 hover:text-gray-900 hover:border-gray-300'
                }
              `}
            >
              <span>{tab.label}</span>
              {tab.count > 0 && (
                <span className={`
                  ml-2 px-2 py-0.5 rounded-full text-xs
                  ${activeTab === tab.id
                    ? tab.alert 
                      ? 'bg-red-100 text-red-700'
                      : 'bg-blue-100 text-blue-700'
                    : 'bg-gray-100 text-gray-600'
                  }
                `}>
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Search Bar */}
      <div className="p-4 border-b border-gray-200">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Search by M-Pesa code, phone, bill ref, name, or status..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
        <div className="mt-2 text-sm text-gray-600">
          Showing {paginatedTransactions.length} of {sortedTransactions.length} transactions
          {searchQuery && ` (filtered from ${filteredByTab.length} in ${activeTab})`}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                <SortableHeader label="Date" sortKey="createdAt" />
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                M-Pesa Code
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                <SortableHeader label="Amount" sortKey="amount" />
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                Bill Ref
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                Phone
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                Name
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                <SortableHeader label="Status" sortKey="status" />
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {paginatedTransactions.length === 0 ? (
              <tr>
                <td colSpan="8" className="px-6 py-12 text-center text-gray-500">
                  {searchQuery 
                    ? 'No transactions found matching your search' 
                    : `No ${activeTab} transactions`
                  }
                </td>
              </tr>
            ) : (
              paginatedTransactions.map((txn) => (
                <tr key={txn.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {formatDate(txn.createdAt)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 font-mono">
                    {txn.mpesaCode}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    KES {txn.amount.toLocaleString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <div className="space-y-1">
                      {txn.correctedBillRefNumber ? (
                        <>
                          <div className="text-gray-400 line-through text-xs font-mono">
                            {txn.billRefNumber}
                          </div>
                          <div className="text-green-700 font-mono font-medium">
                            {txn.correctedBillRefNumber}
                          </div>
                        </>
                      ) : (
                        <span className="text-gray-900 font-mono">
                          {txn.billRefNumber || 'N/A'}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                    {txn.phone || 'N/A'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {txn.name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {getStatusBadge(txn.status)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <div className="flex items-center gap-2">
                      {txn.status === 'STUCK' && (
                        <button
                          onClick={() => onFixPayment(txn)}
                          className="inline-flex items-center gap-1 px-3 py-1 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-xs font-medium"
                        >
                          <Wrench size={14} />
                          Fix
                        </button>
                      )}
                      {txn.corrections && txn.corrections.length > 0 && (
                        <button
                          onClick={() => onViewHistory(txn)}
                          className="inline-flex items-center gap-1 px-3 py-1 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-xs font-medium"
                        >
                          <History size={14} />
                          History
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
          <div className="text-sm text-gray-600">
            Page {currentPage} of {totalPages}
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
              className="flex items-center gap-1 px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-white"
            >
              <ChevronLeft size={16} />
              Previous
            </button>
            <button
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              disabled={currentPage === totalPages}
              className="flex items-center gap-1 px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-white"
            >
              Next
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}