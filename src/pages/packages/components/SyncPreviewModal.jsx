import { X, RefreshCw, CheckCircle, Wifi } from 'lucide-react';

export default function SyncPreviewModal({ profiles, onClose, onConfirm, loading }) {
  return (
    <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-2xl max-w-4xl w-full max-h-[85vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">
              Sync Packages from Router
            </h2>
            <p className="text-sm text-gray-600 mt-1">
              Review profiles before importing into the billing system
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg p-2 transition-all"
            disabled={loading}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Profile List */}
        <div className="p-6 overflow-y-auto max-h-[calc(85vh-180px)]">
          {profiles.length === 0 ? (
            <div className="text-center py-12">
              <Wifi className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">No profiles found on the router</p>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between mb-4">
                <p className="text-sm text-gray-600">
                  Found <span className="font-semibold text-gray-900">{profiles.length}</span> profile(s) on the router
                </p>
              </div>

              {profiles.map((profile, index) => (
                <div
                  key={index}
                  className="bg-gray-50 rounded-lg p-4 border border-gray-200 hover:border-blue-300 hover:shadow-sm transition-all"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-3">
                        <Wifi className="w-4 h-4 text-blue-600" />
                        <h3 className="font-semibold text-gray-900">
                          {profile.name}
                        </h3>
                      </div>
                      
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                        {profile.localAddress && (
                          <div>
                            <span className="text-gray-600">Local:</span>
                            <p className="font-mono text-xs text-gray-900 mt-1">
                              {profile.localAddress}
                            </p>
                          </div>
                        )}
                        
                        {profile.remoteAddress && (
                          <div>
                            <span className="text-gray-600">Remote:</span>
                            <p className="font-mono text-xs text-gray-900 mt-1 break-all">
                              {profile.remoteAddress}
                            </p>
                          </div>
                        )}
                        
                        {profile.rateLimit && (
                          <div>
                            <span className="text-gray-600">Rate Limit:</span>
                            <p className="font-mono text-xs text-gray-900 mt-1">
                              {profile.rateLimit}
                            </p>
                          </div>
                        )}

                        {profile['dns-server'] && (
                          <div>
                            <span className="text-gray-600">DNS:</span>
                            <p className="font-mono text-xs text-gray-900 mt-1">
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
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-200 bg-gray-50">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="px-5 py-2.5 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 active:bg-red-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading || profiles.length === 0}
            className="flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 active:bg-blue-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                Syncing...
              </>
            ) : (
              <>
                <CheckCircle className="w-4 h-4" />
                Confirm & Import {profiles.length} Profile(s)
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}