import { useState } from 'react';
import { Plus, Wifi } from 'lucide-react';
import { Button, ConfirmDialog, PageHeader, StatCard } from '@/components/ui';
import { useHotspotPackagesQuery, useInvalidateHotspot } from '@/hooks/queries';
import useModal from '@/hooks/useModal';
import useToast from '@/hooks/useToast';
import HotspotAdminService, {
  type HotspotAdminPackage,
} from '@/services/admin/hotspot.service';
import { extractApiError } from '@/services/utils';
import HotspotPackageForm from './components/HotspotPackageForm';
import HotspotPackagesTable from './components/HotspotPackagesTable';

export default function HotspotPackages(): React.JSX.Element {
  const [selectedPackage, setSelectedPackage] = useState<HotspotAdminPackage | null>(null);
  const [pendingDisable, setPendingDisable] = useState<HotspotAdminPackage | null>(null);
  const [actionLoadingId, setActionLoadingId] = useState<number | null>(null);

  const formModal = useModal();
  const disableModal = useModal();
  const toast = useToast();

  const { data: packages = [], isLoading, isError, error, refetch } =
    useHotspotPackagesQuery(true);
  const invalidateHotspot = useInvalidateHotspot();

  const activeCount = packages.filter((p) => p.isActive).length;

  const handleCreateClick = () => {
    setSelectedPackage(null);
    formModal.open();
  };

  const handleEditClick = (pkg: HotspotAdminPackage) => {
    setSelectedPackage(pkg);
    formModal.open();
  };

  const handleFormSuccess = () => {
    invalidateHotspot();
    formModal.close();
    setSelectedPackage(null);
  };

  const handleFormClose = () => {
    formModal.close();
    setSelectedPackage(null);
  };

  const handleDisableClick = (pkg: HotspotAdminPackage) => {
    setPendingDisable(pkg);
    disableModal.open();
  };

  const handleDisableCancel = () => {
    if (actionLoadingId !== null) return;
    disableModal.close();
    setPendingDisable(null);
  };

  const handleDisableConfirm = async () => {
    if (!pendingDisable) return;
    setActionLoadingId(pendingDisable.id);
    try {
      const result = await HotspotAdminService.disablePackage(pendingDisable.id);
      invalidateHotspot();
      toast.success(
        result.alreadyDisabled
          ? `"${pendingDisable.name}" is already disabled`
          : `"${pendingDisable.name}" disabled — customers will no longer see this plan`
      );
      disableModal.close();
      setPendingDisable(null);
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to disable hotspot package'));
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleReactivate = async (pkg: HotspotAdminPackage) => {
    setActionLoadingId(pkg.id);
    try {
      await HotspotAdminService.updatePackage(pkg.id, { isActive: true });
      invalidateHotspot();
      toast.success(`"${pkg.name}" reactivated — visible on the captive portal`);
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to reactivate hotspot package'));
    } finally {
      setActionLoadingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Hotspot Packages"
        subtitle="Plans sold on the captive portal (separate from PPPoE packages)"
        color="amber"
        icon={<Wifi size={20} />}
        actions={
          <Button variant="success" onClick={handleCreateClick}>
            <Plus size={18} />
            Create package
          </Button>
        }
      />

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 sm:gap-6">
        <StatCard
          label="Total plans"
          value={isLoading ? '…' : packages.length}
          subLabel="Active + disabled"
          color="amber"
          icon={<Wifi className="w-4 h-4" />}
        />
        <StatCard
          label="Active"
          value={isLoading ? '…' : activeCount}
          subLabel="Visible on portal"
          color="green"
        />
        <StatCard
          label="Disabled"
          value={isLoading ? '…' : packages.length - activeCount}
          subLabel="Hidden from sale"
          color="gray"
        />
      </div>

      {isError && (
        <div
          className="rounded-lg border border-red-500/30 bg-red-500/5 px-4 py-3 text-sm"
          role="alert"
        >
          <p className="font-medium text-red-700 dark:text-red-400">
            Couldn’t load hotspot packages
          </p>
          <p className="mt-1 opacity-80">
            {error instanceof Error ? error.message : 'Request failed'}
          </p>
          <button
            type="button"
            className="mt-3 text-sm font-medium underline underline-offset-2"
            onClick={() => void refetch()}
          >
            Try again
          </button>
        </div>
      )}

      {!isError && (
        <HotspotPackagesTable
          packages={packages}
          loading={isLoading}
          actionLoadingId={actionLoadingId}
          onEdit={handleEditClick}
          onDisable={handleDisableClick}
          onReactivate={(pkg) => void handleReactivate(pkg)}
        />
      )}

      <HotspotPackageForm
        isOpen={formModal.isOpen}
        pkg={selectedPackage}
        onClose={handleFormClose}
        onSuccess={handleFormSuccess}
      />

      <ConfirmDialog
        isOpen={disableModal.isOpen && pendingDisable !== null}
        title="Disable hotspot package"
        message={`Customers will no longer see “${pendingDisable?.name ?? 'this plan'}” on the captive portal.\n\nExisting purchases keep working; you can reactivate later.`}
        confirmLabel="Disable"
        variant="warning"
        loading={actionLoadingId === pendingDisable?.id}
        onConfirm={() => void handleDisableConfirm()}
        onCancel={handleDisableCancel}
      />
    </div>
  );
}
