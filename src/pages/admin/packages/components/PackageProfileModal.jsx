import { useState, useEffect } from 'react';
import { X, Package as PackageIcon, Users, CheckCircle, AlertCircle, Wifi, DollarSign, Calendar, Edit2, Trash2, Lock } from 'lucide-react';
import { toast } from 'react-hot-toast';
import PackageService from '../../../../services/admin/package.service';
import ClientService from '../../../../services/admin/client.service';

export default function PackageProfileModal({ packageId, onClose, onUpdate, onDelete }) {
  const [packageData, setPackageData] = useState(null);
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetchPackageDetails();
    fetchPackageClients();
  }, [packageId]);

  const fetchPackageDetails = async () => {
    try {
      const data = await PackageService.getById(packageId);
      setPackageData(data);
    } catch (error) {
      console.error('Error fetching package:', error);
      toast.error('Failed to load package details');
    }
  };

  const fetchPackageClients = async () => {
    try {
      setLoading(true);
      const allClients = await ClientService.getAll();
      const packageClients = allClients.filter(c => c.packageId === packageId);
      setClients(packageClients);
    } catch (error) {
      console.error('Error fetching clients:', error);
      toast.error('Failed to load clients');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm(
      `Are you sure you want to delete "${packageData.displayName || packageData.profileName}"?\n\n` +
      `This action cannot be undone.`
    )) {
      return;
    }

    setDeleting(true);
    try {
      await PackageService.delete(packageId);
      toast.success('Package deleted successfully');
      onDelete();
      onClose();
    } catch (error) {
      console.error('Delete error:', error);
      const errorMsg = error.response?.data?.details || error.response?.data?.error || 'Failed to delete package';
      toast.error(errorMsg);
    } finally {
      setDeleting(false);
    }
  };

  const handleEdit = () => {
    onUpdate(packageData);
    onClose();
  };

  const getStatusBadge = (status) => {
    if (status === 'ENABLED') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
          <CheckCircle size={12} />
          Enabled
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800">
        <AlertCircle size={12} />
        Disabled
      </span>
    );
  };

  if (!packageData) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/20 backdrop-blur-sm">
        <div className="bg-white rounded-xl shadow-2xl p-12">
          <div className="flex items-center justify-center gap-3">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <span className="text-gray-600">Loading package details...</span>
          </div>
        </div>
      </div>
    );
  }

  const enabledCount = clients.filter(c => c.routerStatus === 'ENABLED').length;
  const disabledCount = clients.filter(c => c.routerStatus === 'DISABLED').length;
  const isLocked = (packageData?.subscriptionCount || 0) > 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/20 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <PackageIcon className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-semibold text-gray-900">
                  {packageData.displayName || packageData.profileName}
                </h2>
                {isLocked && (
                  <div className="flex items-center gap-1 px-2 py-1 bg-amber-100 rounded-md">
                    <Lock size={12} className="text-amber-700" />
                    <span className="text-xs font-medium text-amber-700">Locked</span>
                  </div>
                )}
              </div>
              <p className="text-sm text-gray-500 font-mono">{packageData.profileName}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Package Details Grid */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
              <div className="flex items-center gap-2 text-gray-600 mb-2">
                <Wifi size={16} />
                <span className="text-xs font-medium">Speed</span>
              </div>
              <p className="text-2xl font-bold text-gray-900">
                {packageData.speed}
                <span className="text-sm font-normal text-gray-500 ml-1">Mbps</span>
              </p>
            </div>

            <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
              <div className="flex items-center gap-2 text-gray-600 mb-2">
                <Wifi size={16} />
                <span className="text-xs font-medium">Rate Limit</span>
              </div>
              <p className="text-2xl font-bold text-gray-900">
                {packageData.rateLimit}
                <span className="text-sm font-normal text-gray-500 ml-1"></span>
              </p>
            </div>

            <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
              <div className="flex items-center gap-2 text-gray-600 mb-2">
                <DollarSign size={16} />
                <span className="text-xs font-medium">Price</span>
              </div>
              <p className="text-2xl font-bold text-gray-900">
                {packageData.price.toLocaleString()}
                <span className="text-sm font-normal text-gray-500 ml-1">KSh</span>
              </p>
            </div>

            <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
              <div className="flex items-center gap-2 text-gray-600 mb-2">
                <Calendar size={16} />
                <span className="text-xs font-medium">Duration</span>
              </div>
              <p className="text-2xl font-bold text-gray-900">
                {packageData.duration}
                <span className="text-sm font-normal text-gray-500 ml-1">days</span>
              </p>
            </div>

            <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
              <div className="flex items-center gap-2 text-gray-600 mb-2">
                <Users size={16} />
                <span className="text-xs font-medium">Total Clients</span>
              </div>
              <p className="text-2xl font-bold text-gray-900">{clients.length}</p>
            </div>
          </div>

          {/* Client Statistics */}
          <div className="grid grid-cols-3 gap-4">
            <div className="p-4 bg-gray-50 rounded-lg border border-gray-200 text-center">
              <p className="text-2xl font-bold text-gray-900">{clients.length}</p>
              <p className="text-xs text-gray-600 mt-1">Total</p>
            </div>
            <div className="p-4 bg-green-50 rounded-lg border border-green-200 text-center">
              <p className="text-2xl font-bold text-green-700">{enabledCount}</p>
              <p className="text-xs text-gray-600 mt-1">Enabled</p>
            </div>
            <div className="p-4 bg-red-50 rounded-lg border border-red-200 text-center">
              <p className="text-2xl font-bold text-red-700">{disabledCount}</p>
              <p className="text-xs text-gray-600 mt-1">Disabled</p>
            </div>
          </div>

          {/* Clients List */}
          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-3">
              Clients Using This Package ({clients.length})
            </h3>
            
            {loading ? (
              <div className="text-center py-8 text-gray-500">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
                Loading clients...
              </div>
            ) : clients.length === 0 ? (
              <div className="text-center py-8 text-gray-500 bg-gray-50 rounded-lg border border-gray-200">
                <Users className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                <p>No clients using this package</p>
              </div>
            ) : (
              <div className="border border-gray-200 rounded-lg overflow-hidden">
                <div className="max-h-64 overflow-y-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50 border-b border-gray-200 sticky top-0">
                      <tr>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Account</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Username</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Phone</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {clients.map((client) => (
                        <tr key={client.id} className="hover:bg-gray-50">
                          <td className="px-4 py-2 text-sm font-medium text-gray-900">{client.account}</td>
                          <td className="px-4 py-2 text-sm text-gray-600">{client.username || 'N/A'}</td>
                          <td className="px-4 py-2 text-sm text-gray-600">{client.phone || 'N/A'}</td>
                          <td className="px-4 py-2">{getStatusBadge(client.routerStatus)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between p-6 border-t border-gray-200 bg-gray-50">
          <button
            onClick={handleDelete}
            disabled={deleting || clients.length > 0}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-red-700 bg-red-50 rounded-lg hover:bg-red-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            title={clients.length > 0 ? 'Cannot delete package with active clients' : 'Delete package'}
          >
            <Trash2 size={16} />
            {deleting ? 'Deleting...' : 'Delete Package'}
          </button>
          
          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Close
            </button>
            <button
              onClick={handleEdit}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Edit2 size={16} />
              Edit Package
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}