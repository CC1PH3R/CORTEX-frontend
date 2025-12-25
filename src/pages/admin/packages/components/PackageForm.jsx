import { useState, useEffect } from 'react';
import { X, Save, Loader2, AlertCircle, Plus, Lock } from 'lucide-react';
import PackageService from '../../../../services/admin/package.service';

export default function PackageForm({ pkg, onClose, onSuccess }) {
  const isEditMode = pkg !== null && pkg !== undefined;
  const isLocked = isEditMode && (pkg?.subscriptionCount > 0);
  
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
        const updateData = {
          displayName: formData.displayName.trim() || null,
          speed: speed,
          rateLimit: formData.rateLimit.trim() || null
        };

        // Only include price/duration if package is NOT locked
        if (!isLocked) {
          updateData.price = parseFloat(formData.price);
          updateData.duration = parseInt(formData.duration, 10);
        }

        await PackageService.update(pkg.id, updateData);
      } else {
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
      
      // Handle locked field error specifically
      if (err.response?.status === 409 && err.response?.data?.lockedFields) {
        setError(err.response.data.message);
      } else {
        setError(err.response?.data?.error || err.response?.data?.message || 'Failed to save package. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="bg-white rounded-lg shadow-xl max-w-3xl w-full overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between p-6 border-b border-gray-200">
        <div>
          <h2 className="text-xl font-semibold text-gray-900">
            {isEditMode ? 'Edit Package' : 'Create New Package'}
          </h2>
          {isLocked && (
            <div className="flex items-center gap-2 mt-1">
              <Lock size={14} className="text-amber-600" />
              <span className="text-xs text-amber-600 font-medium">
                Price & Duration locked ({pkg.subscriptionCount} subscription{pkg.subscriptionCount !== 1 ? 's' : ''})
              </span>
            </div>
          )}
        </div>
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
            <>
              {isLocked ? (
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 flex gap-3">
                  <Lock className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                  <div className="text-sm text-amber-700">
                    <p className="font-medium">Package Locked for Data Integrity</p>
                    <p className="mt-1">This package has {pkg.subscriptionCount} active subscription{pkg.subscriptionCount !== 1 ? 's' : ''}. Price and Duration cannot be changed. You can still modify Display Name, Profile Name, and Rate Limit.</p>
                  </div>
                </div>
              ) : (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex gap-3">
                  <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                  <div className="text-sm text-blue-700">
                    <p className="font-medium">Note: Profile Name cannot be changed after creation</p>
                  </div>
                </div>
              )}
            </>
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

          {/* Form Fields */}
          <div className="space-y-4">
            {/* Row 1: Display Name & Profile Name */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Display Name */}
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
                <p className="text-xs text-gray-500 mt-1">Customer-facing name</p>
              </div>

              {/* Profile Name */}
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
              {/* Rate Limit */}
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
                <p className="text-xs text-gray-500 mt-1">Upload/Download</p>
              </div>

              {/* Price - LOCKED if has subscriptions */}
              <div className="relative">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Price (KSh) <span className="text-red-500">*</span>
                  {isLocked && (
                    <Lock size={12} className="inline ml-1 text-amber-600" />
                  )}
                </label>
                <input
                  type="number"
                  required
                  min="0"
                  step="0.01"
                  value={formData.price}
                  onChange={(e) => handleChange('price', e.target.value)}
                  disabled={isLocked}
                  className={`w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 ${
                    isLocked
                      ? 'bg-gray-100 text-gray-600 cursor-not-allowed'
                      : isEditMode 
                        ? 'focus:ring-blue-500' 
                        : 'focus:ring-green-500'
                  } focus:border-transparent outline-none`}
                  placeholder="e.g., 2000"
                />
                <p className="text-xs text-gray-500 mt-1">
                  {isLocked ? 'Locked' : 'Monthly price'}
                </p>
              </div>

              {/* Duration - LOCKED if has subscriptions */}
              <div className="relative">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Duration (Days) <span className="text-red-500">*</span>
                  {isLocked && (
                    <Lock size={12} className="inline ml-1 text-amber-600" />
                  )}
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  value={formData.duration}
                  onChange={(e) => handleChange('duration', e.target.value)}
                  disabled={isLocked}
                  className={`w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 ${
                    isLocked
                      ? 'bg-gray-100 text-gray-600 cursor-not-allowed'
                      : isEditMode 
                        ? 'focus:ring-blue-500' 
                        : 'focus:ring-green-500'
                  } focus:border-transparent outline-none`}
                  placeholder="e.g., 31"
                />
                <p className="text-xs text-gray-500 mt-1">
                  {isLocked ? 'Locked' : 'Days valid'}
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