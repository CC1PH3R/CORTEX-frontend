import { CheckCircle, Wifi } from 'lucide-react';
import { Modal, ModalHeader, ModalBody, ModalFooter } from '../../../../components/ui/Modal';
import { Button } from '../../../../components/ui/Button';
import EmptyState from '../../../../components/ui/EmptyState';

export default function SyncPreviewModal({ isOpen, profiles, onClose, onConfirm, loading }: { isOpen: boolean; profiles: { name: string; localAddress?: string; remoteAddress?: string; rateLimit?: string; 'dns-server'?: string }[]; onClose: () => void; onConfirm: () => Promise<void>; loading?: boolean }) {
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
        </div>
      </ModalHeader>

      <ModalBody>
          {profiles.length === 0 ? (
            <EmptyState
              icon={<Wifi className="w-16 h-16 text-gray-400 dark:text-slate-500" />}
              title="No profiles found"
              description="No profiles found on the router"
            />
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between mb-4">
                <p className="text-sm text-gray-600 dark:text-slate-400">
                  Found <span className="font-semibold text-gray-900 dark:text-slate-100">{profiles.length}</span> profile(s) on the router
                </p>
              </div>

              {profiles.map((profile, index: number) => (
                <div
                  key={index}
                  className="bg-gray-50 dark:bg-slate-900/50 rounded-lg p-4 border border-gray-200 dark:border-slate-700 hover:border-blue-300 hover:shadow-sm transition-all"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-3">
                        <Wifi className="w-4 h-4 text-blue-600" />
                        <h3 className="font-semibold text-gray-900 dark:text-slate-100">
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

                        {('dns-server' in profile) && profile['dns-server'] && (
                          <div>
                            <span className="text-gray-600 dark:text-slate-400">DNS:</span>
                            <p className="font-mono text-xs text-gray-900 dark:text-slate-100 mt-1">
                              {profile['dns-server']}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>

                    <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 ml-3" />
                  </div>
                </div>
              ))}
            </div>
          )}
      </ModalBody>

      <ModalFooter>
        <Button variant="danger" onClick={onClose} disabled={loading}>
          Cancel
        </Button>
        <Button
          onClick={onConfirm}
          disabled={loading || profiles.length === 0}
          loading={loading}
        >
          {!loading && <CheckCircle className="w-4 h-4" />}
          {loading ? 'Syncing...' : `Confirm & Import ${profiles.length} Profile(s)`}
        </Button>
      </ModalFooter>
    </Modal>
  );
}
