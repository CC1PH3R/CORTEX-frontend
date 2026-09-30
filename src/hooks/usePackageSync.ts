import { useState } from 'react';
import SyncService from '@/services/admin/sync.service';
import useModal from '@/hooks/useModal';
import useToast from '@/hooks/useToast';

export type RouterProfile = {
  name: string;
  localAddress?: string;
  remoteAddress?: string;
  rateLimit?: string;
  'dns-server'?: string;
};

export default function usePackageSync(onSyncComplete: () => Promise<void> | void) {
  const toast = useToast();
  const syncModal = useModal();
  const [previewProfiles, setPreviewProfiles] = useState<RouterProfile[]>([]);
  const [syncing, setSyncing] = useState(false);
  const [testingProfiles, setTestingProfiles] = useState(false);

  const handleSyncClick = async () => {
    setTestingProfiles(true);
    const toastId = toast.loading('Checking router for profiles...');
    try {
      const result = await SyncService.testProfiles();
      if (result.success && result.profiles) {
        setPreviewProfiles(result.profiles as RouterProfile[]);
        syncModal.open();
        toast.success(`Found ${result.profiles.length} profile(s)`, { id: toastId });
      } else {
        toast.error('No profiles found on router', { id: toastId });
      }
    } catch (err) {
      console.error('[Sync] Profile test failed:', err);
      toast.error('Failed to connect to router', { id: toastId });
    } finally {
      setTestingProfiles(false);
    }
  };

  const handleConfirmSync = async (profileNames: string[]) => {
    if (profileNames.length === 0) {
      toast.error('Please select at least one profile to import');
      return;
    }

    setSyncing(true);
    const toastId = toast.loading('Syncing profiles from router...');
    try {
      const result = await SyncService.syncProfiles(profileNames);
      if (result.success) {
        toast.success(`Successfully imported ${result.count} package(s)`, { id: toastId });
        syncModal.close();
        setPreviewProfiles([]);
        await onSyncComplete();
      } else {
        toast.error(result.message || 'Failed to sync profiles', { id: toastId });
      }
    } catch (err) {
      console.error('[Sync] Sync failed:', err);
      toast.error('Failed to sync profiles', { id: toastId });
    } finally {
      setSyncing(false);
    }
  };

  const closeSyncModal = () => {
    syncModal.close();
    setPreviewProfiles([]);
  };

  return {
    syncModal,
    previewProfiles,
    syncing,
    testingProfiles,
    handleSyncClick,
    handleConfirmSync,
    closeSyncModal,
  };
}
