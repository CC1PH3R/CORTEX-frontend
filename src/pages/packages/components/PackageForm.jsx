import { useState } from 'react';
import { X, Save, Loader2, AlertCircle } from 'lucide-react';
import PackageService from '../../../services/package.service';

export default function PackageForm({ pkg, onClose, onSuccess }) {
  const [formData, setFormData] = useState({
    name: pkg?.name || '',
    displayName: pkg?.displayName || '',
    price: pkg?.price || ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Prepare data for update
      const updateData = {
        name: formData.name || null,
        displayName: formData.displayName || null,
        price: parseInt(formData.price, 10) || 0
      };

      if (pkg?.id) {
        await PackageService.update(pkg.id, updateData);
      } else {
        setError('Cannot create packages manually. Packages are synced from the router.');
        setLoading(false);
        return;
      }
      
      onSuccess();
      onClose();
    } catch (err) {
      console.error('Error saving package:', err);
      setError(err.response?.data?.message || 'Failed to save package. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="bg-white rounded-lg shadow-xl max-w-lg w-full overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between p-6 border-b border-gray-200">
        <h2 className="text-xl font-semibold text-gray-900">
          Edit Package
        </h2>
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-gray-600 transition-colors"
          disabled={loading}
        >
          <X className="w-6 h-6" />
        </button>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="p-6">
        <div className="space-y-6">
          {/* Info Banner */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex gap-3">
            <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-blue-700">
              <p className="font-medium mb-1">Router-Synced Package</p>
              <p className="text-blue-600">
                Profile settings (speed, duration, network configurations) are managed by your ISP router. 
                Only the package name and price can be edited here.
              </p>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}

          {/* Read-only Router Info */}
          <div className="space-y-3 p-4 bg-gray-50 rounded-lg border border-gray-200">
            <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
              Router Configuration (Read-Only)
            </h3>
            
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <span className="text-gray-600">Profile Name:</span>
                <p className="font-mono font-medium text-gray-900 mt-1">{pkg?.profileName || 'N/A'}</p>
              </div>
              <div>
                <span className="text-gray-600">Speed:</span>
                <p className="font-medium text-gray-900 mt-1">{pkg?.speed || 0} Mbps</p>
              </div>
              <div>
                <span className="text-gray-600">Duration:</span>
                <p className="font-medium text-gray-900 mt-1">{pkg?.duration || 0} days</p>
              </div>
              <div>
                <span className="text-gray-600">Status:</span>
                <p className="font-medium text-gray-900 mt-1">
                  {pkg?.isActive ? 'Active' : 'Inactive'}
                </p>
              </div>
            </div>
          </div>

          {/* Editable Fields */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
              Billing Information (Editable)
            </h3>

            {/* Display Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Display Name (Customer-Facing) <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={formData.displayName}
                onChange={(e) => handleChange('displayName', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                placeholder="e.g., 5 Mbps"
              />
              <p className="text-xs text-gray-500 mt-1">
                Friendly name shown to customers in SMS and invoices. Keep it simple and clear.
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Internal Name (Router-Facing)
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => handleChange('name', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                placeholder="e.g., LAN1-5Mbps (Admin note)"
              />
              <p className="text-xs text-gray-500 mt-1">
                Friendly name Leave empty to use profile name.
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Monthly Price (KSh) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                required
                min="0"
                value={formData.price}
                onChange={(e) => handleChange('price', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                placeholder="e.g., 2000"
              />
              <p className="text-xs text-gray-500 mt-1">
                The amount customers will be charged for this package.
              </p>
            </div>
          </div>
        </div>
      </form>

      {/* Footer */}
      <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-200 bg-gray-50">
        <button
          type="button"
          onClick={onClose}
          disabled={loading}
          className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Cancel
        </button>
        <button
          type="submit"
          onClick={handleSubmit}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Updating...
            </>
          ) : (
            <>
              <Save className="w-4 h-4" />
              Save Changes
            </>
          )}
        </button>
      </div>
    </div>
  );
}