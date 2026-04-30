import { useState, useEffect } from 'react';
import { Calendar, TrendingUp, Users, CheckCircle } from 'lucide-react';
import { billingService } from '../../../../services/superadmin';
import useToast from '../../../../hooks/useToast';
import LoadingSpinner from '../../../../components/ui/LoadingSpinner';
import EmptyState from '../../../../components/ui/EmptyState';
import { Card, CardBody, StatCard } from '../../../../components/ui/Card';
import { Table, TableHeader, TableHeaderCell, TableBody, TableRow, TableCell } from '../../../../components/ui/Table';
import { Badge } from '../../../../components/ui/Badge';
import { Modal, ModalHeader, ModalBody } from '../../../../components/ui/Modal';
import Button from '../../../../components/ui/Button/Button';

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
    } else {
      toast.error(result.error || 'Failed to mark cycle as paid');
    }
    setMarkingId(null);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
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
                  value={`KSH ${detailedBilling.tenant.pricePerClient}`}
                  color="green"
                  icon={<TrendingUp size={20} />}
                />
                <StatCard
                  label="Estimated Revenue"
                  value={`KSH ${detailedBilling.currentMonth.estimatedRevenue.toLocaleString()}`}
                  color="purple"
                  icon={<Calendar size={20} />}
                />
              </div>

              {/* Billing History */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-slate-100 mb-4">Billing History</h3>
                {detailedBilling.history && detailedBilling.history.length > 0 ? (
                  <Card className="overflow-hidden">
                    <div className="overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHeaderCell>Period</TableHeaderCell>
                            <TableHeaderCell align="right">Active Clients</TableHeaderCell>
                            <TableHeaderCell align="right">Price/Client</TableHeaderCell>
                            <TableHeaderCell align="right">Total Amount</TableHeaderCell>
                            <TableHeaderCell align="center">Status</TableHeaderCell>
                            <TableHeaderCell align="center">Payment</TableHeaderCell>
                            <TableHeaderCell align="center">Action</TableHeaderCell>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {detailedBilling.history.map((cycle) => (
                            <TableRow key={cycle.id} className="hover:bg-gray-50 dark:hover:bg-slate-700">
                              <TableCell>{formatDate(cycle.startDate)} - {formatDate(cycle.endDate)}</TableCell>
                              <TableCell align="right">{cycle.activeClients}</TableCell>
                              <TableCell align="right">KSH {cycle.pricePerClient}</TableCell>
                              <TableCell align="right" className="font-semibold">
                                KSH {cycle.totalAmount.toLocaleString()}
                              </TableCell>
                              <TableCell align="center">
                                <Badge variant={cycle.status === 'FINALIZED' ? 'success' : 'warning'}>
                                  {cycle.status === 'FINALIZED' ? 'Finalized' : 'Active'}
                                </Badge>
                              </TableCell>
                              <TableCell align="center">
                                {cycle.status === 'FINALIZED' && cycle.paymentStatus ? (
                                  <Badge variant={cycle.paymentStatus === 'PAID' ? 'success' : 'warning'}>
                                    {cycle.paymentStatus === 'PAID' ? 'Paid' : 'Unpaid'}
                                  </Badge>
                                ) : (
                                  <span className="text-xs text-gray-400 dark:text-slate-500">—</span>
                                )}
                              </TableCell>
                              <TableCell align="center">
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
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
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
