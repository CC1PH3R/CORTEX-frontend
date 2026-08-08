import { useState, useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Calendar, TrendingUp, Users, CheckCircle, Wifi } from 'lucide-react';
import { DataTable, type DataTableColumn } from '@/components/tables';
import { billingService } from '@/services/superadmin';
import useToast from '@/hooks/useToast';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import EmptyState from '@/components/ui/EmptyState';
import { Card, StatCard } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Modal, ModalHeader, ModalBody } from '@/components/ui/Modal';
import { formatCurrency } from '@/utils/formatters';
import Button from '@/components/ui/Button/Button';
import { queryKeys } from '@/hooks/queries/queryKeys';

type TenantBillingHistoryRow = {
  id: number;
  period: string;
  startDate: string;
  endDate: string;
  activeClients: number;
  pricePerClient: number;
  pppoeAmount?: number;
  hotspotCollections?: number;
  hotspotCommissionPercent?: number;
  hotspotFee?: number;
  totalAmount: number;
  status: string;
  paymentStatus?: 'PAID' | 'UNPAID';
  paidAt?: string;
};

type TenantBillingDetails = {
  tenant: { pricePerClient: number; hotspotCommissionPercent?: number };
  currentMonth: {
    activeClients: number;
    estimatedRevenue: number;
    pppoeAmount?: number;
    hotspotCollections?: number;
    hotspotFee?: number;
    hotspotCommissionPercent?: number;
  };
  history: TenantBillingHistoryRow[];
};

const TenantBillingModal = ({
  tenant,
  onClose,
}: {
  tenant: { tenantId: number; tenantName: string };
  onClose: () => void;
}) => {
  const toast = useToast();
  const queryClient = useQueryClient();
  const [detailedBilling, setDetailedBilling] = useState<TenantBillingDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [markingId, setMarkingId] = useState<number | null>(null);

  useEffect(() => {
    void loadTenantBilling();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tenant.tenantId]);

  const loadTenantBilling = async () => {
    setLoading(true);
    setLoadError(null);
    const result = await billingService.getTenantBilling(tenant.tenantId);

    if (result.success) {
      setDetailedBilling((result.data as TenantBillingDetails) || null);
    } else {
      setDetailedBilling(null);
      const message = result.error || 'Failed to load tenant billing details';
      setLoadError(message);
      toast.error(message);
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
      <ModalHeader>
        <div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-slate-100">
            {tenant.tenantName}
          </h2>
          <p className="text-sm text-gray-600 dark:text-slate-400 mt-1">
            Billing Details & History
          </p>
        </div>
      </ModalHeader>

      <ModalBody>
        {loading ? (
          <LoadingSpinner size="md" text="Loading billing details..." />
        ) : detailedBilling ? (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard
                label="PPPoE clients"
                value={detailedBilling.currentMonth.activeClients}
                color="blue"
                icon={<Users size={20} />}
              />
              <StatCard
                label="PPPoE fee"
                value={formatCurrency(
                  detailedBilling.currentMonth.pppoeAmount ??
                    detailedBilling.currentMonth.activeClients *
                      detailedBilling.tenant.pricePerClient,
                  'KSH',
                  0
                )}
                color="blue"
                icon={<TrendingUp size={20} />}
              />
              <StatCard
                label="Hotspot fee"
                value={formatCurrency(detailedBilling.currentMonth.hotspotFee ?? 0, 'KSH', 0)}
                subLabel={`${formatCurrency(detailedBilling.currentMonth.hotspotCollections ?? 0, 'KSH', 0)} × ${detailedBilling.currentMonth.hotspotCommissionPercent ?? detailedBilling.tenant.hotspotCommissionPercent ?? 5}%`}
                color="amber"
                icon={<Wifi size={20} />}
              />
              <StatCard
                label="Total due"
                value={formatCurrency(detailedBilling.currentMonth.estimatedRevenue, 'KSH', 0)}
                color="green"
                icon={<Calendar size={20} />}
              />
            </div>

            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-slate-100 mb-4">
                Billing History
              </h3>
              {detailedBilling.history && detailedBilling.history.length > 0 ? (
                <Card className="overflow-hidden">
                  <DataTable
                    columns={[
                      {
                        key: 'period',
                        label: 'Period',
                        sortable: true,
                        className: 'whitespace-nowrap font-medium',
                        render: (cycle) =>
                          cycle.period ||
                          new Date(cycle.startDate).toLocaleDateString('en-US', {
                            month: 'long',
                            year: 'numeric',
                          }),
                      },
                      {
                        key: 'pppoeAmount',
                        label: 'PPPoE',
                        sortable: true,
                        align: 'right',
                        render: (cycle) =>
                          formatCurrency(
                            cycle.pppoeAmount ?? cycle.activeClients * cycle.pricePerClient,
                            'KSH',
                            0
                          ),
                      },
                      {
                        key: 'hotspotFee',
                        label: 'Hotspot',
                        sortable: true,
                        align: 'right',
                        render: (cycle) => formatCurrency(cycle.hotspotFee ?? 0, 'KSH', 0),
                      },
                      {
                        key: 'totalAmount',
                        label: 'Total',
                        sortable: true,
                        align: 'right',
                        className: 'font-semibold',
                        render: (cycle) => formatCurrency(cycle.totalAmount, 'KSH', 0),
                      },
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
                        render: (cycle) =>
                          cycle.status === 'FINALIZED' && cycle.paymentStatus ? (
                            <Badge variant={cycle.paymentStatus === 'PAID' ? 'success' : 'warning'}>
                              {cycle.paymentStatus === 'PAID' ? 'Paid' : 'Unpaid'}
                            </Badge>
                          ) : (
                            <span className="text-xs text-gray-400 dark:text-slate-500">—</span>
                          ),
                      },
                      {
                        key: 'actions',
                        label: 'Action',
                        align: 'center',
                        render: (cycle) =>
                          cycle.status === 'FINALIZED' && cycle.paymentStatus === 'UNPAID' ? (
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
                <EmptyState title="No billing history yet" />
              )}
            </div>
          </div>
        ) : loadError ? (
          <EmptyState
            title="Failed to load billing"
            description={loadError}
          />
        ) : (
          <EmptyState title="No billing data" />
        )}
      </ModalBody>
    </Modal>
  );
};

export default TenantBillingModal;
