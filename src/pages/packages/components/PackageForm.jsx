import { useState } from 'react';
import { X, Save, Loader2, AlertCircle, Plus } from 'lucide-react';
import PackageService from '../../../services/package.service';

export default function PackageForm({ pkg, onClose, onSuccess }) {
  // Determine if we're in create or edit mode
  const isEditMode = pkg !== null && pkg !== undefined;
  
  const [formData, setFormData] = useState({
    displayName: pkg?.displayName || '',
    profileName: pkg?.profileName || '',
    rateLimit: pkg?.rateLimit || '',
    price: pkg?.price || '',
    duration: pkg?.duration || 31
  });
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Extract speed from rateLimit (same logic as backend)
      const extractSpeed = (rateLimit) => {
        if (!rateLimit) return 0;
        const match = rateLimit.match(/\/(\d+)([KMG])?/i);
        if (!match) return 0;
        const speed = parseInt(match[1]);
        const unit = match[2]?.toUpperCase();
        if (unit === 'K') return Math.round(speed / 1024);
        if (unit === 'G') return speed * 1024;
        return speed;
      };

      const speed = extractSpeed(formData.rateLimit);

      if (isEditMode) {
        // Edit mode - update package
        const updateData = {
          displayName: formData.displayName.trim() || null,
          price: parseFloat(formData.price),
          speed: speed,
          duration: parseInt(formData.duration, 10),
          rateLimit: formData.rateLimit.trim() || null
        };

        await PackageService.update(pkg.id, updateData);
      } else {
        // Create mode - create new package
        const createData = {
          profileName: formData.profileName.trim(),
          speed: speed,
          price: parseFloat(formData.price),
          duration: parseInt(formData.duration, 10),
          rateLimit: formData.rateLimit.trim() || null
        };

        await PackageService.create(createData);
      }
      
      onSuccess();
      onClose();
    } catch (err) {
      console.error('Error saving package:', err);
      setError(err.response?.data?.error || err.response?.data?.message || 'Failed to save package. Please try again.');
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
          {isEditMode ? 'Edit Package' : 'Create New Package'}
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
          {isEditMode ? (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex gap-3">
              <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-blue-700">
                <p className="font-medium">Note: Profile Name cannot be changed after creation</p>
              </div>
            </div>
          ) : (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex gap-3">
              <AlertCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-green-700">
                <p className="font-medium">This will create a package on both the billing system and MikroTik router</p>
              </div>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}

          {/* Form Fields - 2 Rows Layout */}
          <div className="space-y-4">
            {/* Row 1: Display Name & Profile Name */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* 1. Display Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Display Name
                </label>
                <input
                  type="text"
                  value={formData.displayName}
                  onChange={(e) => handleChange('displayName', e.target.value)}
                  className={`w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 ${
                    isEditMode ? 'focus:ring-blue-500' : 'focus:ring-green-500'
                  } focus:border-transparent outline-none`}
                  placeholder="e.g., 5 Mbps"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Customer-facing name
                </p>
              </div>

              {/* 2. Profile Name - Read-only in edit mode */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Profile Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.profileName}
                  onChange={(e) => handleChange('profileName', e.target.value)}
                  disabled={isEditMode}
                  className={`w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 ${
                    isEditMode 
                      ? 'bg-gray-100 text-gray-600 cursor-not-allowed' 
                      : 'focus:ring-green-500 focus:border-transparent'
                  } outline-none`}
                  placeholder="e.g., LAN1_5Mbps"
                />
                <p className="text-xs text-gray-500 mt-1">
                  {isEditMode ? 'Cannot be changed' : 'MikroTik profile'}
                </p>
              </div>
            </div>

            {/* Row 2: Rate Limit, Price & Validity */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* 3. Rate Limit */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Rate Limit
                </label>
                <input
                  type="text"
                  value={formData.rateLimit}
                  onChange={(e) => handleChange('rateLimit', e.target.value)}
                  className={`w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 ${
                    isEditMode ? 'focus:ring-blue-500' : 'focus:ring-green-500'
                  } focus:border-transparent outline-none`}
                  placeholder="e.g., 5M/5M"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Upload/Download
                </p>
              </div>

              {/* 4. Price */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Price (KSh) <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  required
                  min="0"
                  step="0.01"
                  value={formData.price}
                  onChange={(e) => handleChange('price', e.target.value)}
                  className={`w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 ${
                    isEditMode ? 'focus:ring-blue-500' : 'focus:ring-green-500'
                  } focus:border-transparent outline-none`}
                  placeholder="e.g., 2000"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Monthly price
                </p>
              </div>

              {/* 5. Validity (Duration) */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Validity (Days) <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  value={formData.duration}
                  onChange={(e) => handleChange('duration', e.target.value)}
                  className={`w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 ${
                    isEditMode ? 'focus:ring-blue-500' : 'focus:ring-green-500'
                  } focus:border-transparent outline-none`}
                  placeholder="e.g., 31"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Days valid
                </p>
              </div>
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
          className={`flex items-center gap-2 px-4 py-2 text-sm font-medium text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
            isEditMode 
              ? 'bg-blue-600 hover:bg-blue-700' 
              : 'bg-green-600 hover:bg-green-700'
          }`}
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              {isEditMode ? 'Updating...' : 'Creating...'}
            </>
          ) : (
            <>
              {isEditMode ? (
                <>
                  <Save className="w-4 h-4" />
                  Save Changes
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  Create Package
                </>
              )}
            </>
          )}
        </button>
      </div>
    </div>
  );
}