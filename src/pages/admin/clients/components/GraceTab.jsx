import { useState, useEffect } from 'react';
import { Clock, CheckCircle, XCircle } from 'lucide-react';
import { toast } from 'react-hot-toast';
import GraceService from '../../../../services/admin/grace.service';

const GraceTab = ({ client, onUpdate }) => {
  const [graceHistory, setGraceHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  
  // Form state
  const [days, setDays] = useState(3);
  const [reason, setReason] = useState('');
  const [showRevokeConfirm, setShowRevokeConfirm] = useState(false);
  const [revokeReason, setRevokeReason] = useState('');
  const [showGrantConfirm, setShowGrantConfirm] = useState(false);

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
    } catch (error) {
      console.error('Failed to fetch grace history:', error);
    } finally {
      setLoading(false);
    }
  };

  // Show confirmation dialog
  const handleGrantGraceRequest = (e) => {
    e.preventDefault();
    
    // Temporary 28 days limit for business rule - remember to revert back to seven days later
    if (days < 1 || days > 28) {
      toast.error('Days must be between 1 and 28');
      return;
    }

    // Validate reason (required with minimum length)
    if (!reason || reason.trim().length < 10) {
      toast.error('Please provide a meaningful reason (at least 10 characters)');
      return;
    }

    // Show confirmation dialog
    setShowGrantConfirm(true);
  };

  // Grant grace period (after confirmation)
  const handleGrantGrace = async () => {
    setShowGrantConfirm(false);

    try {
      setActionLoading(true);
      await GraceService.grant(client.id, days, reason || null);
      
      toast.success(`Grace period of ${days} day(s) granted successfully`);
      
      // Reset form
      setDays(3);
      setReason('');
      
      // Refresh data
      await fetchGraceHistory();
      if (onUpdate) await onUpdate();
      
    } catch (error) {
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
      
    } catch (error) {
      console.error('Failed to revoke grace:', error);
      toast.error('Failed to revoke grace period');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Educational Banner - Always Visible */}
      <div className="p-4 bg-amber-50 border-l-4 border-amber-400 rounded-lg">
        <div className="flex items-start gap-3">
          <div className="flex-1">
            <h3 className="text-sm font-semibold text-amber-900 mb-1">⚠️ Grace Period Guidelines</h3>
            <p className="text-sm text-amber-800 leading-relaxed">
              Grace periods provide <strong>temporary access without generating revenue</strong>. Use this feature sparingly and only for legitimate cases such as payment delays or critical service issues. Each grant requires a clear justification.
            </p>
            <p className="text-xs text-amber-700 mt-2 italic">
              💡 Consider: Will this help retain a paying customer, or enable non-payment?
            </p>
          </div>
        </div>
      </div>
      {/* Active Grace Status */}
      {hasActiveGrace && (
        <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle className="text-amber-600" size={20} />
                <h3 className="font-semibold text-amber-900">Active Grace Period</h3>
              </div>
              <p className="text-sm text-amber-800 mb-1">
                <strong>{client.graceDaysGranted} day(s)</strong>
              </p>
              <p className="text-xs text-amber-700">
                Expires: {new Date(client.graceUntil).toLocaleString()}
              </p>
              {client.graceReason && (
                <p className="text-xs text-amber-600 mt-2 italic">
                  Reason: {client.graceReason}
                </p>
              )}
            </div>
            <button
              onClick={() => setShowRevokeConfirm(true)}
              disabled={actionLoading}
              className="px-3 py-1.5 text-sm font-medium text-red-700 border border-red-300 rounded-lg hover:bg-red-50 transition-colors disabled:opacity-50"
            >
              Revoke
            </button>
          </div>
        </div>
      )}

      {/* Grant Grace Form */}
      {canGrantGrace && (
        <div className="p-4 bg-white border border-gray-200 rounded-lg">
          <h3 className="font-semibold text-gray-900 mb-3">Grant Grace Period</h3>
          <p className="text-sm text-gray-600 mb-4">
            Provide temporary access for clients with payment delays or service issues. (Maximum 28 days per grant)
          </p>
          
          <form onSubmit={handleGrantGraceRequest} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Days (1-28) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                min="1"
                max="28"
                value={days}
                onChange={(e) => setDays(parseInt(e.target.value))}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Reason <span className="text-red-500">*</span> <span className="text-xs text-gray-500">(Min. 10 characters)</span>
              </label>
              <textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Provide a clear, specific reason. e.g., 'Client's salary delayed by 2 weeks, good payment history' or 'Router issue causing billing delay'"
                rows={3}
                required
                minLength={10}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none"
              />
              {reason && reason.length < 10 && (
                <p className="text-xs text-red-500 mt-1">Please provide at least 10 characters ({reason.length}/10)</p>
              )}
            </div>

            <button
              type="submit"
              disabled={actionLoading}
              className="w-full px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {actionLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Granting...
                </>
              ) : (
                'Grant Grace Period'
              )}
            </button>
          </form>
        </div>
      )}

      {/* Grace History */}
      <div className="p-4 bg-white border border-gray-200 rounded-lg">
        <h3 className="font-semibold text-gray-900 mb-4">Grace History</h3>
        
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <div className="w-6 h-6 border-2 border-gray-300 border-t-blue-600 rounded-full animate-spin" />
          </div>
        ) : graceHistory.length === 0 ? (
          <p className="text-sm text-gray-500 text-center py-8">No grace history</p>
        ) : (
          <div className="space-y-3">
            {graceHistory.map((log) => (
              <div key={log.id} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                <div className="flex-shrink-0 mt-1">
                  {log.status === 'ACTIVE' && <CheckCircle size={16} className="text-amber-600" />}
                  {log.status === 'EXPIRED' && <Clock size={16} className="text-gray-400" />}
                  {log.status === 'REVOKED' && <XCircle size={16} className="text-red-600" />}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm font-medium text-gray-900">
                      {log.daysGranted} day(s)
                    </span>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${
                      log.status === 'ACTIVE' ? 'bg-amber-100 text-amber-700' :
                      log.status === 'EXPIRED' ? 'bg-gray-100 text-gray-600' :
                      'bg-red-100 text-red-700'
                    }`}>
                      {log.status}
                    </span>
                  </div>
                  <p className="text-xs text-gray-600">
                    Granted: {new Date(log.grantedAt).toLocaleDateString()}
                  </p>
                  <p className="text-xs text-gray-600">
                    Expires: {new Date(log.expiresAt).toLocaleDateString()}
                  </p>
                  {log.reason && (
                    <p className="text-xs text-gray-500 mt-1 italic">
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
      {showGrantConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
            <div className="mb-4">
              <div className="flex items-center gap-2 mb-2">
                <svg className="w-6 h-6 text-amber-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
                <h3 className="text-lg font-semibold text-gray-900">Confirm Grace Period</h3>
              </div>
              <p className="text-sm text-gray-600 mb-3">
                You are about to grant <strong className="text-amber-600">{days} day(s)</strong> of grace period to this client.
              </p>
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg mb-3">
                <p className="text-xs font-medium text-amber-900 mb-2">Important Reminders:</p>
                <ul className="text-xs text-amber-800 space-y-1 list-disc list-inside">
                  <li>Grace periods do NOT generate revenue</li>
                  <li>Use only for legitimate payment delays or service issues</li>
                  <li>Consider if this will help retain a paying customer</li>
                  <li>This action will be logged and auditable</li>
                </ul>
              </div>
              <div className="p-3 bg-gray-50 rounded-lg">
                <p className="text-xs font-medium text-gray-700 mb-1">Reason:</p>
                <p className="text-sm text-gray-900 italic">\"{reason}\"</p>
              </div>
            </div>
            
            <div className="flex gap-3">
              <button
                onClick={() => setShowGrantConfirm(false)}
                disabled={actionLoading}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleGrantGrace}
                disabled={actionLoading}
                className="flex-1 px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {actionLoading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Granting...
                  </>
                ) : (
                  'Confirm & Grant'
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Revoke Confirmation Dialog */}
      {showRevokeConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Revoke Grace Period?</h3>
            <p className="text-sm text-gray-600 mb-4">
              This will immediately revoke the active grace period. If the client has no active subscription, they will be disabled.
            </p>
            
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Reason (optional)
              </label>
              <textarea
                value={revokeReason}
                onChange={(e) => setRevokeReason(e.target.value)}
                placeholder="e.g., Client payment received"
                rows={2}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none"
              />
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowRevokeConfirm(false)}
                disabled={actionLoading}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleRevokeGrace}
                disabled={actionLoading}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {actionLoading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Revoking...
                  </>
                ) : (
                  'Revoke Grace'
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GraceTab;