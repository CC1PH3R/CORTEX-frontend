import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Clock, CheckCircle, XCircle, AlertTriangle } from 'lucide-react';
import { Button, FormField, LoadingSpinner, Modal, ModalBody } from '@/components/ui';
import { useToast } from '@/hooks';
import GraceService from '@/services/admin/grace.service';
import { extractApiError } from '@/services/utils';
import type { GraceLog, Subscription } from '@/types/models';
import { formatDate } from '@/utils';

function grantFailure(error: unknown): { message: string; retriable: boolean; code?: string } {
  const message = extractApiError(error, 'Failed to grant grace period');
  if (!axios.isAxiosError(error)) {
    return { message, retriable: true };
  }
  const data = error.response?.data as { retriable?: unknown; code?: unknown } | undefined;
  return {
    message,
    retriable: typeof data?.retriable === 'boolean' ? data.retriable : true,
    code: typeof data?.code === 'string' ? data.code : undefined,
  };
}

const GraceTab = ({ client, onUpdate }: {
  client: {
    id: number;
    graceUntil?: string | null;
    graceDaysGranted?: number | null;
    graceReason?: string | null;
    subscription?: Subscription[];
  };
  onUpdate?: () => Promise<void>;
}) => {
  const toast = useToast();
  const [graceHistory, setGraceHistory] = useState<GraceLog[]>([]);
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  
  // Form state
  const [days, setDays] = useState(3);
  const [reason, setReason] = useState('');
  const [showRevokeConfirm, setShowRevokeConfirm] = useState(false);
  const [revokeReason, setRevokeReason] = useState('');
  const [showGrantConfirm, setShowGrantConfirm] = useState(false);
  const [grantBlock, setGrantBlock] = useState<{ message: string; code?: string } | null>(null);

  // Check grace status
  const hasActiveGrace = client.graceUntil && new Date(client.graceUntil) > new Date();
  const hasActiveSubscription = client.subscription?.some((sub) => sub.status === 'ACTIVE') ?? false;
  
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

  const handleGrantGraceRequest = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (days < 1 || days > 31) {
      toast.error('Days must be between 1 and 31');
      return;
    }

    if (!reason || reason.trim().length < 10) {
      toast.error('Please provide a meaningful reason (at least 10 characters)');
      return;
    }

    setShowGrantConfirm(true);
  };

  const handleGrantGrace = async () => {
    setShowGrantConfirm(false);

    try {
      setActionLoading(true);
      await GraceService.grant(client.id, days, reason || '');
      
      toast.success(`Grace period of ${days} day(s) granted successfully`);
      
      setDays(3);
      setReason('');
      setGrantBlock(null);
      
      await fetchGraceHistory();
      if (onUpdate) await onUpdate();
      
    } catch (error: unknown) {
      const failure = grantFailure(error);
      console.error('Failed to grant grace:', error);
      toast.error(failure.message);
      setGrantBlock(failure.retriable ? null : { message: failure.message, code: failure.code });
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
      
      setShowRevokeConfirm(false);
      setRevokeReason('');
      
      await fetchGraceHistory();
      if (onUpdate) await onUpdate();
      
    } catch (error: unknown) {
      console.error('Failed to revoke grace:', error);
      toast.error(extractApiError(error, 'Failed to revoke grace period'));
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

          {grantBlock && (
            <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg" role="alert">
              <div className="flex items-start gap-2">
                <AlertTriangle className="text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" size={18} />
                <div>
                  <p className="text-sm text-red-900 dark:text-red-200">{grantBlock.message}</p>
                  {grantBlock.code === 'ROUTER_ACCOUNT_NOT_FOUND' && (
                    <Link to="/mikrotik" className="text-xs font-medium text-red-800 dark:text-red-300 underline mt-1 inline-block">
                      Check router integrity
                    </Link>
                  )}
                </div>
              </div>
            </div>
          )}
          
          <form onSubmit={handleGrantGraceRequest} className="space-y-4">
            <FormField label="Days (1-31)" required>
              <div className="flex items-center gap-3">
                <input
                  type="number"
                  min="1"
                  max="31"
                  value={days}
                  onChange={(e) => {
                    setDays(parseInt(e.target.value));
                    setGrantBlock(null);
                  }}
                  required
                  className="bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 w-20 px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-center"
                />
                <div className="flex gap-2 flex-1">
                  {([{ label: '3 days', value: 3 }, { label: '1 week', value: 7 }, { label: '1 month', value: 31 }] as const).map(({ label, value: v }) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => {
                        setDays(v);
                        setGrantBlock(null);
                      }}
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

            <FormField
              label="Reason"
              required
              helperText="Min. 10 characters"
              error={reason && reason.length < 10 ? `Please provide at least 10 characters (${reason.length}/10)` : undefined}
            >
              <textarea
                value={reason}
                onChange={(e) => {
                  setReason(e.target.value);
                  setGrantBlock(null);
                }}
                placeholder="Provide a clear, specific reason. e.g., 'Client's salary delayed by 2 weeks, good payment history' or 'Router issue causing billing delay'"
                rows={3}
                required
                minLength={10}
                className="bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none"
              />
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

      {/* Grant Grace Confirmation Dialog */}
      <Modal isOpen={showGrantConfirm} onClose={() => setShowGrantConfirm(false)} size="sm" showCloseButton={false}>
        <ModalBody>
          <div className="mb-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-slate-100 mb-2">Confirm Grace Period</h3>
            <p className="text-sm text-gray-600 dark:text-slate-400 mb-3">
              You are about to grant <strong className="text-amber-600">{days} day(s)</strong> of grace period to this client.
            </p>
            {hasActiveSubscription && (
              <div className="mb-3 p-3 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700 rounded-lg">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" size={18} />
                  <div>
                    <p className="text-sm font-medium text-amber-900 dark:text-amber-200">
                      This client already has an active paid subscription.
                    </p>
                    <p className="text-xs text-amber-800 dark:text-amber-300 mt-1">
                      Granting grace will extend their subscription end date by {days} day(s).
                    </p>
                  </div>
                </div>
              </div>
            )}
            <div className="p-3 bg-gray-50 dark:bg-slate-900/50 rounded-lg">
              <p className="text-xs font-medium text-gray-700 dark:text-slate-300 mb-1">Reason:</p>
              <p className="text-sm text-gray-900 dark:text-slate-100 italic">&quot;{reason}&quot;</p>
            </div>
          </div>
          
          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={() => setShowGrantConfirm(false)}
              disabled={actionLoading}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              onClick={handleGrantGrace}
              disabled={actionLoading}
              loading={actionLoading}
              className="flex-1 bg-amber-600 hover:bg-amber-700 focus:ring-amber-500 text-white"
            >
              Confirm & Grant
            </Button>
          </div>
        </ModalBody>
      </Modal>

      {/* Revoke Confirmation Dialog */}
      <Modal isOpen={showRevokeConfirm} onClose={() => setShowRevokeConfirm(false)} size="sm" showCloseButton={false}>
        <ModalBody>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-slate-100 mb-2">Revoke Grace Period?</h3>
          <p className="text-sm text-gray-600 dark:text-slate-400 mb-4">
            {hasActiveSubscription
              ? `This will revoke the grace period and pull the subscription end date back by ${client.graceDaysGranted ?? 0} day(s).`
              : 'This will immediately revoke the active grace period. The client will be disabled.'}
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
