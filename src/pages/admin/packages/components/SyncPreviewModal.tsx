import { useEffect, useMemo, useState } from 'react';
import { CheckCircle, Wifi } from 'lucide-react';
import { Modal, ModalHeader, ModalBody, ModalFooter } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import EmptyState from '@/components/ui/EmptyState';
import SearchInput from '@/components/ui/SearchInput';
import type { RouterProfile } from '@/hooks/usePackageSync';

export default function SyncPreviewModal({
  isOpen,
  profiles,
  existingProfileNames,
  onClose,
  onConfirm,
  loading,
}: {
  isOpen: boolean;
  profiles: RouterProfile[];
  existingProfileNames: string[];
  onClose: () => void;
  onConfirm: (profileNames: string[]) => Promise<void>;
  loading?: boolean;
}) {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [search, setSearch] = useState('');

  const existing = useMemo(() => new Set(existingProfileNames), [existingProfileNames]);

  useEffect(() => {
    if (!isOpen) {
      setSelected(new Set());
      setSearch('');
    }
  }, [isOpen]);

  useEffect(() => {
    setSelected((prev) => {
      const next = new Set([...prev].filter((name) => !existing.has(name)));
      return next.size === prev.size ? prev : next;
    });
  }, [existing]);

  const available = profiles.filter((profile) => !existing.has(profile.name));
  const alreadyImported = profiles.length - available.length;
  const needle = search.trim().toLowerCase();
  const visible = needle
    ? profiles.filter((profile) => profile.name.toLowerCase().includes(needle))
    : profiles;

  const toggle = (name: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });
  };

  const toggleAll = () => {
    if (selected.size === available.length && available.length > 0) {
      setSelected(new Set());
      return;
    }
    setSelected(new Set(available.map((profile) => profile.name)));
  };

  const handleConfirm = () => {
    if (selected.size === 0 || loading) return;
    return onConfirm([...selected]);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="lg" closeOnBackdrop={!loading} showCloseButton={!loading}>
      <ModalHeader>
        <div>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-slate-100">
            Sync Packages from Router
          </h2>
          <p className="text-sm text-gray-600 dark:text-slate-400 mt-1">
            Review profiles before importing into the billing system
          </p>
          {profiles.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-2">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 dark:bg-blue-900/40 text-blue-800 dark:text-blue-300">
                {profiles.length} on router
              </span>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 dark:bg-green-900/40 text-green-800 dark:text-green-300">
                {available.length} available
              </span>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-slate-300">
                {alreadyImported} already imported
              </span>
            </div>
          )}
        </div>
      </ModalHeader>

      <ModalBody className="flex flex-col min-h-0 overflow-hidden">
        {profiles.length === 0 ? (
          <EmptyState
            icon={<Wifi className="w-16 h-16 text-gray-400 dark:text-slate-500" />}
            title="No profiles found"
            description="No profiles found on the router"
          />
        ) : (
          <div className="flex flex-col flex-1 min-h-0 gap-3">
            <div className="flex gap-3 shrink-0">
              <SearchInput
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search profiles..."
                debounceMs={0}
                className="flex-1"
              />
              <Button
                variant="outline"
                onClick={toggleAll}
                disabled={available.length === 0 || loading}
              >
                {selected.size === available.length && available.length > 0 ? 'Deselect All' : 'Select All'}
              </Button>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto space-y-3">
              {visible.length === 0 ? (
                <p className="py-8 text-center text-sm text-gray-500 dark:text-slate-400">
                  No profiles match your search
                </p>
              ) : (
                visible.map((profile) => {
                  const imported = existing.has(profile.name);
                  const checked = selected.has(profile.name);
                  return (
                    <div
                      key={profile.name}
                      className={`bg-gray-50 dark:bg-slate-900/50 rounded-lg p-4 border border-gray-200 dark:border-slate-700 transition-all ${
                        imported ? 'opacity-50' : 'hover:border-blue-300 hover:shadow-sm'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3 flex-1 min-w-0">
                          {!imported && (
                            <input
                              type="checkbox"
                              checked={checked}
                              disabled={loading}
                              onChange={() => toggle(profile.name)}
                              className="mt-1 w-4 h-4 text-blue-600 border-gray-300 dark:border-slate-600 rounded focus:ring-2 focus:ring-blue-500"
                              aria-label={`Select ${profile.name}`}
                            />
                          )}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-3">
                              <Wifi className="w-4 h-4 text-blue-600 flex-shrink-0" />
                              <h3 className="font-semibold text-gray-900 dark:text-slate-100 truncate">
                                {profile.name}
                              </h3>
                            </div>

                            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                              {profile.localAddress && (
                                <div>
                                  <span className="text-gray-600 dark:text-slate-400">Local:</span>
                                  <p className="font-mono text-xs text-gray-900 dark:text-slate-100 mt-1">
                                    {profile.localAddress}
                                  </p>
                                </div>
                              )}
                              {profile.remoteAddress && (
                                <div>
                                  <span className="text-gray-600 dark:text-slate-400">Remote:</span>
                                  <p className="font-mono text-xs text-gray-900 dark:text-slate-100 mt-1 break-all">
                                    {profile.remoteAddress}
                                  </p>
                                </div>
                              )}
                              {profile.rateLimit && (
                                <div>
                                  <span className="text-gray-600 dark:text-slate-400">Rate Limit:</span>
                                  <p className="font-mono text-xs text-gray-900 dark:text-slate-100 mt-1">
                                    {profile.rateLimit}
                                  </p>
                                </div>
                              )}
                              {profile['dns-server'] && (
                                <div>
                                  <span className="text-gray-600 dark:text-slate-400">DNS:</span>
                                  <p className="font-mono text-xs text-gray-900 dark:text-slate-100 mt-1">
                                    {profile['dns-server']}
                                  </p>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>

                        {imported && (
                          <span className="inline-flex items-center px-2 py-1 text-xs font-medium rounded-full bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-slate-400 flex-shrink-0">
                            Already Imported
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}
      </ModalBody>

      {profiles.length > 0 && (
        <ModalFooter className="justify-between">
          <span className="text-sm font-medium text-gray-900 dark:text-slate-100">
            {selected.size} profile{selected.size !== 1 ? 's' : ''} selected
          </span>
          <div className="flex gap-2">
            <Button variant="danger" onClick={onClose} disabled={loading}>
              Cancel
            </Button>
            <Button
              onClick={handleConfirm}
              disabled={loading || selected.size === 0}
              loading={loading}
            >
              {!loading && <CheckCircle className="w-4 h-4" />}
              {loading ? 'Syncing...' : 'Import Selected'}
            </Button>
          </div>
        </ModalFooter>
      )}
    </Modal>
  );
}
