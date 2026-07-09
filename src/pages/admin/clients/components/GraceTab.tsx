import { useState, useEffect } from 'react';
import { Clock, CheckCircle, XCircle } from 'lucide-react';
import { Button, FormField, LoadingSpinner, Modal, ModalBody } from '@/components/ui';
import { useToast } from '@/hooks';
import GraceService from '@/services/admin/grace.service';
import type { GraceLog } from '@/types/models';
import { formatDate } from '@/utils';

const GraceTab = ({ client, onUpdate }: { client: { id: number; graceUntil?: string | null; graceDaysGranted?: number | null; graceReason?: string | null }; onUpdate?: () => Promise<void> }) => {
  const toast = useToast();
  const [graceHistory, setGraceHistory] = useState<GraceLog[]>([]);
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  
  // Form state
  const [days, setDays] = useState(3);
  const [showRevokeConfirm, setShowRevokeConfirm] = useState(false);
  const [revokeReason, setRevokeReason] = useState('');

  // Check grace status
  const hasActiveGrace = client.graceUntil && new Date(client.graceUntil) > new Date();
  
  const canGrantGrace = !hasActiveGrace;


  // Fetch grace history
  useEffect(() => {
    fetchGraceHistory();
  }, [client.id]);

  const fetchGraceHistory = async () => {
    try {
      setLoading(true);
      const response = await GraceService.getHistory(client.id);
      setGraceHistory(response.data || []);
    } catch (error: unknown) {
      console.error('Failed to fetch grace history:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleGrantGrace = async (e: React.FormEvent) => {
    e.preventDefault();

    if (days < 1 || days > 31) {
      toast.error('Days must be between 1 and 31');
      return;
    }

    try {
      setActionLoading(true);
      await GraceService.grant(client.id, days);

      toast.success(`Grace period of ${days} day(s) granted successfully`);

      setDays(3);

      await fetchGraceHistory();
      if (onUpdate) await onUpdate();
    } catch (error: unknown) {
      console.error('Failed to grant grace:', error);
      toast.error('Failed to grant grace period');
    } finally {
      setActionLoading(false);
    }
  };

  // Revoke grace period
  const handleRevokeGrace = async () => {
    try {
      setActionLoading(true);
      await GraceService.revoke(client.id, revokeReason || 'Admin revocation');
      
      toast.success('Grace period revoked successfully');
      
      // Close confirm dialog
      setShowRevokeConfirm(false);
      setRevokeReason('');
      
      // Refresh data
      await fetchGraceHistory();
      if (onUpdate) await onUpdate();
      
    } catch (error: unknown) {
      console.error('Failed to revoke grace:', error);
      toast.error('Failed to revoke grace period');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Active Grace Status */}
      {hasActiveGrace && (
        <div className="p-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700 rounded-lg">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle className="text-amber-600 dark:text-amber-400" size={20} />
                <h3 className="font-semibold text-amber-900 dark:text-amber-300">Active Grace Period</h3>
              </div>
              <p className="text-sm text-amber-800 dark:text-amber-200 mb-1">
                <strong>{client.graceDaysGranted} day(s)</strong>
              </p>
              <p className="text-xs text-amber-700 dark:text-amber-400">
                Expires: {formatDate(client.graceUntil, 'full')}
              </p>
              {client.graceReason && (
                <p className="text-xs text-amber-600 dark:text-amber-500 mt-2 italic">
                  Reason: {client.graceReason}
                </p>
              )}
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowRevokeConfirm(true)}
              disabled={actionLoading}
              className="text-red-700 border-red-300 hover:bg-red-50"
            >
              Revoke
            </Button>
          </div>
        </div>
      )}

      {/* Grant Grace Form */}
      {canGrantGrace && (
        <div className="p-4 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-lg">
          <h3 className="font-semibold text-gray-900 dark:text-slate-100 mb-3">Grant Grace Period</h3>
          <p className="text-sm text-gray-600 dark:text-slate-400 mb-4">
            Grant temporary access (1–31 days per grant).
          </p>

          <form onSubmit={handleGrantGrace} className="space-y-4">
            <FormField label="Days (1-31)" required>
              <div className="flex items-center gap-3">
                <input
                  type="number"
                  min="1"
                  max="31"
                  value={days}
                  onChange={(e) => setDays(parseInt(e.target.value))}
                  required
                  className="bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 w-20 px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-center"
                />
                <div className="flex gap-2 flex-1">
                  {([{ label: '3 days', value: 3 }, { label: '1 week', value: 7 }, { label: '1 month', value: 31 }] as const).map(({ label, value: v }) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => setDays(v)}
                      className={`flex-1 px-3 py-2 text-xs font-medium rounded-lg border transition-colors ${
                        days === v
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-white dark:bg-slate-700 text-gray-700 dark:text-slate-300 border-gray-300 dark:border-slate-600 hover:bg-blue-50 dark:hover:bg-slate-600'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            </FormField>

            <Button
              type="submit"
              disabled={actionLoading}
              loading={actionLoading}
              className="w-full"
            >
              Grant Grace Period
            </Button>
          </form>
        </div>
      )}

      {/* Grace History */}
      <div className="p-4 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-lg">
        <h3 className="font-semibold text-gray-900 dark:text-slate-100 mb-4">Grace History</h3>
        
        {loading ? (
          <div className="py-8">
            <LoadingSpinner />
          </div>
        ) : graceHistory.length === 0 ? (
          <p className="text-sm text-gray-500 dark:text-slate-400 text-center py-8">No grace history</p>
        ) : (
          <div className="space-y-3">
            {graceHistory.map((log: GraceLog) => (
              <div key={log.id} className="flex items-start gap-3 p-3 bg-gray-50 dark:bg-slate-900/50 rounded-lg">
                <div className="flex-shrink-0 mt-1">
                  {log.status === 'ACTIVE' && <CheckCircle size={16} className="text-amber-600" />}
                  {log.status === 'EXPIRED' && <Clock size={16} className="text-gray-400 dark:text-slate-500" />}
                  {log.status === 'REVOKED' && <XCircle size={16} className="text-red-600" />}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm font-medium text-gray-900 dark:text-slate-100">
                      {log.daysGranted} day(s)
                    </span>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${
                      log.status === 'ACTIVE' ? 'bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300' :
                      log.status === 'EXPIRED' ? 'bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-slate-400' :
                      'bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-400'
                    }`}>
                      {log.status}
                    </span>
                  </div>
                  <p className="text-xs text-gray-600 dark:text-slate-400">
                    Granted: {formatDate(log.grantedAt, 'short')}
                    {log.grantedByUser && (
                      <> by <span className="font-medium">{log.grantedByUser.username}</span></>
                    )}
                  </p>
                  <p className="text-xs text-gray-600 dark:text-slate-400">
                    Expires: {formatDate(log.expiresAt || log.grantedAt, 'short')}
                  </p>
                  {log.reason && (
                    <p className="text-xs text-gray-500 dark:text-slate-400 mt-1 italic">
                      {log.reason}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Revoke Confirmation Dialog */}
      <Modal isOpen={showRevokeConfirm} onClose={() => setShowRevokeConfirm(false)} size="sm" showCloseButton={false}>
        <ModalBody>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-slate-100 mb-2">Revoke Grace Period?</h3>
          <p className="text-sm text-gray-600 dark:text-slate-400 mb-4">
            This will immediately revoke the active grace period. If the client has no active subscription, they will be disabled.
          </p>
          
          <FormField label="Reason" helperText="Optional" className="mb-4">
            <textarea
              value={revokeReason}
              onChange={(e) => setRevokeReason(e.target.value)}
              placeholder="e.g., Client payment received"
              rows={2}
              className="bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none"
            />
          </FormField>

          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={() => setShowRevokeConfirm(false)}
              disabled={actionLoading}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={handleRevokeGrace}
              disabled={actionLoading}
              loading={actionLoading}
              className="flex-1"
            >
              Revoke Grace
            </Button>
          </div>
        </ModalBody>
      </Modal>
    </div>
  );
};

export default GraceTab;
