import { useState } from 'react';
import { Plus, Wifi } from 'lucide-react';
import { Button, PageHeader, StatCard } from '@/components/ui';
import { useHotspotPackagesQuery, useInvalidateHotspot } from '@/hooks/queries';
import useModal from '@/hooks/useModal';
import type { HotspotAdminPackage } from '@/services/admin/hotspot.service';
import HotspotPackageForm from './components/HotspotPackageForm';
import HotspotPackagesTable from './components/HotspotPackagesTable';

export default function HotspotPackages(): React.JSX.Element {
  const [selectedPackage, setSelectedPackage] = useState<HotspotAdminPackage | null>(null);
  const formModal = useModal();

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
          onEdit={handleEditClick}
        />
      )}

      <HotspotPackageForm
        isOpen={formModal.isOpen}
        pkg={selectedPackage}
        onClose={handleFormClose}
        onSuccess={handleFormSuccess}
      />
    </div>
  );
}
