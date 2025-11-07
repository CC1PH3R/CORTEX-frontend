import { useState, useEffect } from 'react';
import { Clock, CheckCircle, AlertCircle, XCircle } from 'lucide-react';
import { toast } from 'react-hot-toast';
import GraceService from '../../../services/grace.service';

const GraceTab = ({ client, onUpdate }) => {
  const [graceHistory, setGraceHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  
  // Form state
  const [days, setDays] = useState(3);
  const [reason, setReason] = useState('');
  const [showRevokeConfirm, setShowRevokeConfirm] = useState(false);
  const [revokeReason, setRevokeReason] = useState('');

  // Check grace status
  const hasActiveGrace = client.graceUntil && new Date(client.graceUntil) > new Date();
  
  const graceGrantedThisMonth = () => {
    if (!client.graceGrantedAt) return false;
    const grantDate = new Date(client.graceGrantedAt);
    const now = new Date();
    return grantDate.getMonth() === now.getMonth() && 
           grantDate.getFullYear() === now.getFullYear();
  };

  const canGrantGrace = !hasActiveGrace && !graceGrantedThisMonth();

  // Calculate days remaining
  const getDaysRemaining = () => {
    if (!hasActiveGrace) return 0;
    const now = new Date();
    const expiry = new Date(client.graceUntil);
    const diff = expiry - now;
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  };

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

  // Grant grace period
  const handleGrantGrace = async (e) => {
    e.preventDefault();
    
    if (days < 1 || days > 7) {
      toast.error('Days must be between 1 and 7');
      return;
    }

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
      {/* Active Grace Status */}
      {hasActiveGrace && (
        <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle className="text-green-600" size={20} />
                <h3 className="font-semibold text-green-900">Active Grace Period</h3>
              </div>
              <p className="text-sm text-green-800 mb-1">
                <strong>{getDaysRemaining()} day(s) remaining</strong>
              </p>
              <p className="text-xs text-green-700">
                Expires: {new Date(client.graceUntil).toLocaleString()}
              </p>
              {client.graceReason && (
                <p className="text-xs text-green-600 mt-2 italic">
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

      {/* Monthly Limit Warning */}
      {!hasActiveGrace && graceGrantedThisMonth() && (
        <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <div className="flex items-start gap-3">
            <AlertCircle className="text-yellow-600 flex-shrink-0 mt-0.5" size={20} />
            <div>
              <h3 className="font-semibold text-yellow-900 mb-1">Monthly Limit Reached</h3>
              <p className="text-sm text-yellow-800">
                Grace already granted on {new Date(client.graceGrantedAt).toLocaleDateString()}. 
                Can grant again after {new Date(new Date().getFullYear(), new Date().getMonth() + 1, 1).toLocaleDateString()}.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Grant Grace Form */}
      {canGrantGrace && (
        <div className="p-4 bg-white border border-gray-200 rounded-lg">
          <h3 className="font-semibold text-gray-900 mb-3">Grant Grace Period</h3>
          <p className="text-sm text-gray-600 mb-4">
            Provide temporary access for clients with payment delays or service issues.
          </p>
          
          <form onSubmit={handleGrantGrace} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Days (1-7) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                min="1"
                max="7"
                value={days}
                onChange={(e) => setDays(parseInt(e.target.value))}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Reason (optional)
              </label>
              <textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="e.g., Payment delay, Connection issues"
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none"
              />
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
                  {log.status === 'ACTIVE' && <CheckCircle size={16} className="text-green-600" />}
                  {log.status === 'EXPIRED' && <Clock size={16} className="text-gray-400" />}
                  {log.status === 'REVOKED' && <XCircle size={16} className="text-red-600" />}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm font-medium text-gray-900">
                      {log.daysGranted} day(s)
                    </span>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${
                      log.status === 'ACTIVE' ? 'bg-green-100 text-green-700' :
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