import { useState, useEffect } from 'react';
import { Package as PackageIcon, Users, CheckCircle, AlertCircle, Wifi, DollarSign, Calendar, Trash2, Lock } from 'lucide-react';
import PackageService from '@/services/admin/package.service';
import ClientService from '@/services/admin/client.service';
import { Modal, ModalHeader, ModalBody, ModalFooter } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { TableHeaderCell } from '@/components/ui/Table';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import EmptyState from '@/components/ui/EmptyState';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import useToast from '@/hooks/useToast';
import useModal from '@/hooks/useModal';
import type { Client, Package } from '@/types/models';
import { formatCurrency } from '@/utils';

type PackageProfileData = Package & { subscriptionCount?: number };

export default function PackageProfileModal({ isOpen, packageId, onClose, onDelete }: { isOpen: boolean; packageId?: number; onClose: () => void; onDelete?: () => void }) {
  const [packageData, setPackageData] = useState<PackageProfileData | null>(null);
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const toast = useToast();
  const confirmModal = useModal();

  useEffect(() => {
    if (isOpen && packageId) {
      fetchPackageDetails();
      fetchPackageClients();
    }
  }, [isOpen, packageId]);

  const fetchPackageDetails = async () => {
    try {
      const data = await PackageService.getById(packageId!) as PackageProfileData;
      setPackageData(data);
    } catch (error: unknown) {
      console.error('Error fetching package:', error);
      toast.error('Failed to load package details');
    }
  };

  const fetchPackageClients = async () => {
    try {
      setLoading(true);
      const allClients = await ClientService.getAll() as Client[];
      const packageClients = allClients.filter((c) => c.packageId === packageId);
      setClients(packageClients);
    } catch (error: unknown) {
      console.error('Error fetching clients:', error);
      toast.error('Failed to load clients');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await PackageService.delete(packageId!);
      toast.success('Package deleted successfully');
      confirmModal.close();
      onDelete?.();
      onClose();
    } catch (error) {
      console.error('Delete error:', error);
      const apiError = error as { response?: { data?: { details?: string; error?: string } } };
      const errorMsg = apiError.response?.data?.details || apiError.response?.data?.error || 'Failed to delete package';
      toast.error(errorMsg);
    } finally {
      setDeleting(false);
    }
  };

  const getStatusBadge = (status: string) => {
    if (status === 'ENABLED') {
      return <Badge variant="success" size="sm" icon={<CheckCircle size={12} />}>Enabled</Badge>;
    }
    return <Badge variant="danger" size="sm" icon={<AlertCircle size={12} />}>Disabled</Badge>;
  };

  if (!packageData) {
    return (
      <Modal isOpen={isOpen} onClose={onClose} size="lg">
        <ModalBody>
          <div className="py-12">
            <LoadingSpinner text="Loading package details..." size="lg" />
          </div>
        </ModalBody>
      </Modal>
    );
  }

  const enabledCount = clients.filter(c => c.routerStatus === 'ENABLED').length;
  const disabledCount = clients.filter(c => c.routerStatus === 'DISABLED').length;
  const isLocked = (packageData?.subscriptionCount || 0) > 0;

  return (
    <>
    <Modal isOpen={isOpen} onClose={onClose} size="lg">
      <ModalHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
            <PackageIcon className="w-6 h-6 text-blue-600 dark:text-blue-400" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-slate-100">
                {packageData.displayName || packageData.profileName}
              </h2>
              {isLocked && (
                <div className="flex items-center gap-1 px-2 py-1 bg-amber-100 dark:bg-amber-900/30 rounded-md">
                  <Lock size={12} className="text-amber-700 dark:text-amber-400" />
                  <span className="text-xs font-medium text-amber-700 dark:text-amber-400">Locked</span>
                </div>
              )}
            </div>
            <p className="text-sm text-gray-500 dark:text-slate-400 font-mono">{packageData.profileName}</p>
          </div>
        </div>
      </ModalHeader>

        {/* Content */}
        <ModalBody>
          <div className="space-y-6">
          {/* Package Details Grid */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div className="p-4 bg-gray-50 dark:bg-slate-900/50 rounded-lg border border-gray-200 dark:border-slate-700">
              <div className="flex items-center gap-2 text-gray-600 dark:text-slate-400 mb-2">
                <Wifi size={16} />
                <span className="text-xs font-medium">Speed</span>
              </div>
              <p className="text-2xl font-bold text-gray-900 dark:text-slate-100">
                {packageData.speed}
                <span className="text-sm font-normal text-gray-500 dark:text-slate-400 ml-1">Mbps</span>
              </p>
            </div>

            <div className="p-4 bg-gray-50 dark:bg-slate-900/50 rounded-lg border border-gray-200 dark:border-slate-700">
              <div className="flex items-center gap-2 text-gray-600 dark:text-slate-400 mb-2">
                <Wifi size={16} />
                <span className="text-xs font-medium">Rate Limit</span>
              </div>
              <p className="text-2xl font-bold text-gray-900 dark:text-slate-100">
                {packageData.rateLimit}
                <span className="text-sm font-normal text-gray-500 dark:text-slate-400 ml-1"></span>
              </p>
            </div>

            <div className="p-4 bg-gray-50 dark:bg-slate-900/50 rounded-lg border border-gray-200 dark:border-slate-700">
              <div className="flex items-center gap-2 text-gray-600 dark:text-slate-400 mb-2">
                <DollarSign size={16} />
                <span className="text-xs font-medium">Price</span>
              </div>
              <p className="text-2xl font-bold text-gray-900 dark:text-slate-100">
                {formatCurrency(packageData.price)}
              </p>
            </div>

            <div className="p-4 bg-gray-50 dark:bg-slate-900/50 rounded-lg border border-gray-200 dark:border-slate-700">
              <div className="flex items-center gap-2 text-gray-600 dark:text-slate-400 mb-2">
                <Calendar size={16} />
                <span className="text-xs font-medium">Duration</span>
              </div>
              <p className="text-2xl font-bold text-gray-900 dark:text-slate-100">
                {packageData.duration}
                <span className="text-sm font-normal text-gray-500 dark:text-slate-400 ml-1">days</span>
              </p>
            </div>

            <div className="p-4 bg-gray-50 dark:bg-slate-900/50 rounded-lg border border-gray-200 dark:border-slate-700">
              <div className="flex items-center gap-2 text-gray-600 dark:text-slate-400 mb-2">
                <Users size={16} />
                <span className="text-xs font-medium">Total Clients</span>
              </div>
              <p className="text-2xl font-bold text-gray-900 dark:text-slate-100">{clients.length}</p>
            </div>
          </div>

          {/* Client Statistics */}
          <div className="grid grid-cols-3 gap-4">
            <div className="p-4 bg-gray-50 dark:bg-slate-900/50 rounded-lg border border-gray-200 dark:border-slate-700 text-center">
              <p className="text-2xl font-bold text-gray-900 dark:text-slate-100">{clients.length}</p>
              <p className="text-xs text-gray-600 dark:text-slate-400 mt-1">Total</p>
            </div>
            <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800 text-center">
              <p className="text-2xl font-bold text-green-700 dark:text-green-400">{enabledCount}</p>
              <p className="text-xs text-gray-600 dark:text-slate-400 mt-1">Enabled</p>
            </div>
            <div className="p-4 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800 text-center">
              <p className="text-2xl font-bold text-red-700 dark:text-red-400">{disabledCount}</p>
              <p className="text-xs text-gray-600 dark:text-slate-400 mt-1">Disabled</p>
            </div>
          </div>

          {/* Clients List */}
          <div>
            <h3 className="text-sm font-semibold text-gray-900 dark:text-slate-100 mb-3">
              Clients Using This Package ({clients.length})
            </h3>
            
            {loading ? (
              <div className="py-8">
                <LoadingSpinner text="Loading clients..." />
              </div>
            ) : clients.length === 0 ? (
              <EmptyState
                icon={<Users className="w-16 h-16 text-gray-400 dark:text-slate-500" />}
                title="No clients"
                description="No clients using this package"
              />
            ) : (
              <div className="border border-gray-200 dark:border-slate-700 rounded-lg overflow-hidden">
                <div className="max-h-64 overflow-y-auto">
                  <table className="w-full">
                    <thead>
                      <tr>
                        <TableHeaderCell className="sticky top-0 z-10 bg-gray-50 dark:bg-slate-900 border-b border-gray-200 dark:border-slate-700">Account</TableHeaderCell>
                        <TableHeaderCell className="sticky top-0 z-10 bg-gray-50 dark:bg-slate-900 border-b border-gray-200 dark:border-slate-700">Username</TableHeaderCell>
                        <TableHeaderCell className="sticky top-0 z-10 bg-gray-50 dark:bg-slate-900 border-b border-gray-200 dark:border-slate-700">Phone</TableHeaderCell>
                        <TableHeaderCell className="sticky top-0 z-10 bg-gray-50 dark:bg-slate-900 border-b border-gray-200 dark:border-slate-700">Status</TableHeaderCell>
                      </tr>
                    </thead>
                    <tbody className="bg-white dark:bg-slate-800 divide-y divide-gray-200 dark:divide-slate-700">
                      {clients.map((client) => (
                        <tr key={client.id} className="hover:bg-gray-50 dark:hover:bg-slate-700">
                          <td className="px-4 py-2 text-sm font-medium text-gray-900 dark:text-slate-100">{client.account}</td>
                          <td className="px-4 py-2 text-sm text-gray-600 dark:text-slate-400">{client.username || 'N/A'}</td>
                          <td className="px-4 py-2 text-sm text-gray-600 dark:text-slate-400">{client.phone || 'N/A'}</td>
                          <td className="px-4 py-2">{getStatusBadge(client.routerStatus)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
          </div>
        </ModalBody>

        {/* Footer Actions */}
        <ModalFooter>
          <Button
            variant="danger"
            onClick={confirmModal.open}
            disabled={deleting || clients.length > 0}
            title={clients.length > 0 ? 'Cannot delete package with active clients' : 'Delete package'}
          >
            <Trash2 size={16} />
            Delete Package
          </Button>
        </ModalFooter>
    </Modal>

    {/* Delete Confirmation */}
    <ConfirmDialog
      isOpen={confirmModal.isOpen}
      title="Delete Package"
      message={`Are you sure you want to delete "${packageData?.displayName || packageData?.profileName}"? This action cannot be undone.`}
      confirmLabel="Delete"
      variant="danger"
      loading={deleting}
      onConfirm={handleDelete}
      onCancel={confirmModal.close}
    />
    </>
  );
}
