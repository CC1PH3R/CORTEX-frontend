import { useState, useEffect } from 'react';
import { Plus, Package } from 'lucide-react';
import PackageService from '@/services/admin/package.service';
import PackageForm from './components/PackageForm';
import PackageProfileModal from './components/PackageProfileModal';
import PackagesTable, { type PackageRow } from './components/PackagesTable';
import SyncPreviewModal from './components/SyncPreviewModal';
import { Button, PageHeader, StatCard } from '@/components/ui';
import useModal from '@/hooks/useModal';
import usePackageSync from '@/hooks/usePackageSync';
import useToast from '@/hooks/useToast';

export default function Packages() {
  const [packages, setPackages] = useState<PackageRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPackage, setSelectedPackage] = useState<PackageRow | null>(null);
  const [selectedPackageId, setSelectedPackageId] = useState<number | null>(null);

  const toast = useToast();
  const formModal = useModal();
  const profileModal = useModal();

  const fetchPackages = async () => {
    try {
      setLoading(true);
      const data = await PackageService.getAll() as PackageRow[];
      setPackages(data);
    } catch (err) {
      console.error('Package fetch error:', err);
      toast.error('Failed to load packages');
    } finally {
      setLoading(false);
    }
  };

  const {
    syncModal,
    previewProfiles,
    syncing,
    testingProfiles,
    handleSyncClick,
    handleConfirmSync,
    closeSyncModal,
  } = usePackageSync(fetchPackages);

  useEffect(() => {
    fetchPackages();
  }, []);

  const activePackages = packages.filter((p) => (p.subscriptionCount || 0) > 0).length;
  const totalClients = packages.reduce((sum, p) => sum + (p.clientCount || 0), 0);

  const handleCreateClick = () => {
    setSelectedPackage(null);
    formModal.open();
  };

  const handleEditClick = (pkg: PackageRow) => {
    setSelectedPackage(pkg);
    formModal.open();
  };

  const handleViewProfile = (pkg: PackageRow) => {
    setSelectedPackageId(pkg.id);
    profileModal.open();
  };

  const handleFormSuccess = () => {
    fetchPackages();
    formModal.close();
    setSelectedPackage(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Packages"
        subtitle="Manage internet packages and router profiles"
        color="blue"
        icon={<Package size={20} />}
        actions={(
          <div className="flex gap-2">
            <Button onClick={handleSyncClick} disabled={testingProfiles} loading={testingProfiles}>
              Sync from Router
            </Button>
            <Button variant="success" onClick={handleCreateClick}>
              <Plus size={18} />
              Create Package
            </Button>
          </div>
        )}
      />

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
        <StatCard
          label="Total Packages"
          value={packages.length}
          subLabel="All packages"
          color="blue"
          icon={<Package className="w-4 h-4" />}
        />
        <StatCard
          label="In Use"
          value={activePackages}
          subLabel="With active subscriptions"
          color="green"
          icon={<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
        />
        <StatCard
          label="Not In Use"
          value={packages.length - activePackages}
          subLabel="No active subscriptions"
          color="gray"
          icon={<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" /></svg>}
        />
        <StatCard
          label="Total Clients"
          value={totalClients}
          subLabel="Across all packages"
          color="amber"
          icon={<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" /></svg>}
        />
      </div>

      <PackagesTable
        packages={packages}
        loading={loading}
        onViewProfile={handleViewProfile}
        onEdit={handleEditClick}
      />

      <PackageForm
        isOpen={formModal.isOpen}
        pkg={selectedPackage}
        onClose={() => { formModal.close(); setSelectedPackage(null); }}
        onSuccess={handleFormSuccess}
      />

      <PackageProfileModal
        isOpen={profileModal.isOpen && !!selectedPackageId}
        packageId={selectedPackageId ?? undefined}
        onClose={() => { profileModal.close(); setSelectedPackageId(null); }}
        onDelete={fetchPackages}
      />

      <SyncPreviewModal
        isOpen={syncModal.isOpen}
        profiles={previewProfiles}
        onClose={closeSyncModal}
        onConfirm={handleConfirmSync}
        loading={syncing}
      />
    </div>
  );
}
