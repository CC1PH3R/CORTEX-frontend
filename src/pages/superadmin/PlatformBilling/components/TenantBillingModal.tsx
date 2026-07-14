import { useState, useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Calendar, TrendingUp, Users, CheckCircle } from 'lucide-react';
import { DataTable, type DataTableColumn } from '@/components/tables';
import { billingService } from '@/services/superadmin';
import useToast from '@/hooks/useToast';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import EmptyState from '@/components/ui/EmptyState';
import { Card, CardBody, StatCard } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Modal, ModalHeader, ModalBody } from '@/components/ui/Modal';
import { formatCurrency, formatDate } from '@/utils/formatters';
import Button from '@/components/ui/Button/Button';
import { queryKeys } from '@/hooks/queries/queryKeys';

type TenantBillingHistoryRow = {
  id: number;
  startDate: string;
  endDate: string;
  activeClients: number;
  pricePerClient: number;
  totalAmount: number;
  status: string;
  paymentStatus?: 'PAID' | 'UNPAID';
  paidAt?: string;
};

type TenantBillingDetails = {
  tenant: { pricePerClient: number };
  currentMonth: { activeClients: number; estimatedRevenue: number };
  history: TenantBillingHistoryRow[];
};

const TenantBillingModal = ({ tenant, onClose }: { tenant: { tenantId: number; tenantName: string }; onClose: () => void }) => {
  const toast = useToast();
  const queryClient = useQueryClient();
  const [detailedBilling, setDetailedBilling] = useState<TenantBillingDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [markingId, setMarkingId] = useState<number | null>(null);

  useEffect(() => {
    loadTenantBilling();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tenant.tenantId]);

  const loadTenantBilling = async () => {
    setLoading(true);
    const result = await billingService.getTenantBilling(tenant.tenantId);
    
    if (result.success) {
      setDetailedBilling((result.data as TenantBillingDetails) || null);
    } else {
      toast.error(result.error || 'Failed to load tenant billing details');
    }
    setLoading(false);
  };

  const handleMarkPaid = async (cycleId: number) => {
    setMarkingId(cycleId);
    const result = await billingService.markCycleAsPaid(cycleId);
    if (result.success) {
      toast.success('Billing cycle marked as paid');
      await loadTenantBilling();
      void queryClient.invalidateQueries({ queryKey: queryKeys.platform.all });
    } else {
      toast.error(result.error || 'Failed to mark cycle as paid');
    }
    setMarkingId(null);
  };

  return (
    <Modal isOpen={!!tenant} onClose={onClose} size="lg">
      {/* Header */}
      <ModalHeader>
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-slate-100">{tenant.tenantName}</h2>
            <p className="text-sm text-gray-600 dark:text-slate-400 mt-1">Billing Details & History</p>
          </div>
      </ModalHeader>

      {/* Content */}
      <ModalBody>
          {loading ? (
            <LoadingSpinner size="md" text="Loading billing details..." />
          ) : detailedBilling ? (
            <div className="space-y-6">
              {/* Current Month Summary */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <StatCard
                  label="Active Clients"
                  value={detailedBilling.currentMonth.activeClients}
                  color="blue"
                  icon={<Users size={20} />}
                />
                <StatCard
                  label="Price per Client"
                  value={formatCurrency(detailedBilling.tenant.pricePerClient, 'KSH', 0)}
                  color="green"
                  icon={<TrendingUp size={20} />}
                />
                <StatCard
                  label="Estimated Revenue"
                  value={formatCurrency(detailedBilling.currentMonth.estimatedRevenue, 'KSH', 0)}
                  color="purple"
                  icon={<Calendar size={20} />}
                />
              </div>

              {/* Billing History */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-slate-100 mb-4">Billing History</h3>
                {detailedBilling.history && detailedBilling.history.length > 0 ? (
                  <Card className="overflow-hidden">
                    <DataTable
                      columns={[
                        { key: 'period', label: 'Period', sortable: true, render: (cycle) => `${formatDate(cycle.startDate, 'short')} - ${formatDate(cycle.endDate, 'short')}` },
                        { key: 'activeClients', label: 'Active Clients', sortable: true, align: 'right' },
                        { key: 'pricePerClient', label: 'Price/Client', sortable: true, align: 'right', render: (cycle) => formatCurrency(cycle.pricePerClient, 'KSH', 0) },
                        { key: 'totalAmount', label: 'Total Amount', sortable: true, align: 'right', className: 'font-semibold', render: (cycle) => formatCurrency(cycle.totalAmount, 'KSH', 0) },
                        {
                          key: 'status',
                          label: 'Status',
                          sortable: true,
                          align: 'center',
                          render: (cycle) => (
                            <Badge variant={cycle.status === 'FINALIZED' ? 'success' : 'warning'}>
                              {cycle.status === 'FINALIZED' ? 'Finalized' : 'Active'}
                            </Badge>
                          ),
                        },
                        {
                          key: 'paymentStatus',
                          label: 'Payment',
                          sortable: true,
                          align: 'center',
                          render: (cycle) => (
                            <>
                              {cycle.status === 'FINALIZED' && cycle.paymentStatus ? (
                                <Badge variant={cycle.paymentStatus === 'PAID' ? 'success' : 'warning'}>
                                  {cycle.paymentStatus === 'PAID' ? 'Paid' : 'Unpaid'}
                                </Badge>
                              ) : (
                                <span className="text-xs text-gray-400 dark:text-slate-500">—</span>
                              )}
                            </>
                          ),
                        },
                        {
                          key: 'actions',
                          label: 'Action',
                          align: 'center',
                          render: (cycle) => (
                            <>
                              {cycle.status === 'FINALIZED' && cycle.paymentStatus === 'UNPAID' ? (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  icon={<CheckCircle size={14} />}
                                  loading={markingId === cycle.id}
                                  onClick={() => handleMarkPaid(cycle.id)}
                                >
                                  Mark Paid
                                </Button>
                              ) : (
                                <span className="text-xs text-gray-400 dark:text-slate-500">—</span>
                              )}
                            </>
                          ),
                        },
                      ] satisfies DataTableColumn<TenantBillingHistoryRow>[]}
                      data={detailedBilling.history}
                      searchable={false}
                      pageSize={Math.max(detailedBilling.history.length, 1)}
                      initialSort={{ key: 'startDate', direction: 'desc' }}
                      wrapperClassName="border-0 rounded-none shadow-none"
                      getRowKey={(cycle) => cycle.id}
                    />
                  </Card>
                ) : (
                  <EmptyState
                    icon={<Calendar size={40} />}
                    title="No billing history available"
                  />
                )}
              </div>

              {/* Info Note */}
              <Card className="bg-blue-50 border-blue-200">
                <CardBody>
                  <p className="text-sm text-blue-800">
                    <span className="font-medium">Note:</span> Billing cycles are finalized on the 1st of each month at 00:05 AM.
                    Current month revenue is an estimate based on active clients as of today.
                  </p>
                </CardBody>
              </Card>
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500 dark:text-slate-400">
              <p>Failed to load billing details</p>
            </div>
          )}
      </ModalBody>
    </Modal>
  );
};

export default TenantBillingModal;
