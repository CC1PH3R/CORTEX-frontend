import { useState, useEffect } from 'react';
import { Save, AlertCircle, Plus, Lock } from 'lucide-react';
import PackageService from '../../../../services/admin/package.service';
import { Modal, ModalHeader, ModalBody, ModalFooter } from '../../../../components/ui/Modal';
import { Button } from '../../../../components/ui/Button';
import { FormField } from '../../../../components/ui/Form';
import useToast from '../../../../hooks/useToast';
import type { Package } from '../../../../types/models';

type PackageFormModel = Pick<Package, 'id' | 'displayName' | 'profileName' | 'rateLimit' | 'price' | 'duration'> & {
  subscriptionCount?: number;
};

export default function PackageForm({ isOpen, pkg, onClose, onSuccess }: { isOpen: boolean; pkg?: PackageFormModel | null; onClose: () => void; onSuccess: () => void }) {
  const isEditMode = pkg !== null && pkg !== undefined;
  const isLocked = isEditMode && ((pkg?.subscriptionCount ?? 0) > 0);
  const toast = useToast();

  const [formData, setFormData] = useState({
    displayName: pkg?.displayName || '',
    profileName: pkg?.profileName || '',
    rateLimit: pkg?.rateLimit || '',
    price: pkg?.price?.toString() || '',
    duration: pkg?.duration?.toString() || '31'
  });
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setFormData({
        displayName: pkg?.displayName || '',
        profileName: pkg?.profileName || '',
        rateLimit: pkg?.rateLimit || '',
        price: pkg?.price?.toString() || '',
        duration: pkg?.duration?.toString() || '31'
      });
      setError('');
    }
  }, [isOpen, pkg?.id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const extractSpeed = (rateLimit: string) => {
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
        const updateData: Record<string, unknown> = {
          displayName: formData.displayName.trim() || null,
          speed: speed,
          rateLimit: formData.rateLimit.trim() || null
        };

        // Only include price/duration if package is NOT locked
        if (!isLocked) {
          updateData.price = parseFloat(formData.price);
          updateData.duration = parseInt(formData.duration, 10);
        }

        await PackageService.update(pkg!.id, updateData);
        toast.success(`Package "${updateData.displayName || pkg.profileName}" updated successfully`);
      } else {
        const createData = {
          profileName: formData.profileName.trim(),
          speed: speed,
          price: parseFloat(formData.price),
          duration: parseInt(formData.duration, 10),
          rateLimit: formData.rateLimit.trim() || null
        };

        await PackageService.create(createData);
        toast.success(`Package "${formData.displayName.trim() || formData.profileName.trim()}" created successfully`);
      }

      onSuccess();
      onClose();
    } catch (err) {
      console.error('Error saving package:', err);
      const apiErr = err as { response?: { status?: number; data?: { lockedFields?: unknown; message?: string; error?: string } } };
      
      // Handle locked field error specifically
      if (apiErr.response?.status === 409 && apiErr.response?.data?.lockedFields) {
        setError(apiErr.response.data.message || 'Package fields are locked');
      } else {
        setError(apiErr.response?.data?.error || apiErr.response?.data?.message || 'Failed to save package. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="md" showCloseButton={!loading}>
      <ModalHeader>
        <div>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-slate-100">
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
      </ModalHeader>

      {/* Form */}
      <form onSubmit={handleSubmit}>
        <ModalBody>
        <div className="space-y-6">
          {/* Info Banner */}
          {isEditMode ? (
            <>
              {isLocked ? (
                <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg p-4 flex gap-3">
                  <Lock className="w-5 h-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
                  <div className="text-sm text-amber-700 dark:text-amber-300">
                    <p className="font-medium">Package Locked for Data Integrity</p>
                    <p className="mt-1">This package has {pkg.subscriptionCount} active subscription{pkg.subscriptionCount !== 1 ? 's' : ''}. Price and Duration cannot be changed. You can still modify Display Name, Profile Name, and Rate Limit.</p>
                  </div>
                </div>
              ) : (
                <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4 flex gap-3">
                  <AlertCircle className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
                  <div className="text-sm text-blue-700 dark:text-blue-300">
                    <p className="font-medium">Note: Profile Name cannot be changed after creation</p>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4 flex gap-3">
              <AlertCircle className="w-5 h-5 text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-green-700 dark:text-green-300">
                <p className="font-medium">This will create a package on both the billing system and MikroTik router</p>
              </div>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
              <p className="text-sm text-red-700 dark:text-red-300">{error}</p>
            </div>
          )}

          {/* Form Fields */}
          <div className="space-y-4">
            {/* Row 1: Display Name & Profile Name */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField label="Display Name" helperText="Customer-facing name">
                <input
                  type="text"
                  value={formData.displayName}
                  onChange={(e) => handleChange('displayName', e.target.value)}
                  className={`bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 ${
                    isEditMode ? 'focus:ring-blue-500' : 'focus:ring-green-500'
                  } focus:border-transparent outline-none`}
                  placeholder="e.g., 5 Mbps"
                />
              </FormField>

              <FormField
                label="Profile Name"
                required
                helperText={isEditMode ? 'Cannot be changed' : 'MikroTik profile'}
              >
                <input
                  type="text"
                  required
                  value={formData.profileName}
                  onChange={(e) => handleChange('profileName', e.target.value)}
                  disabled={isEditMode}
                  className={`w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 ${
                    isEditMode 
                      ? 'bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-slate-400 cursor-not-allowed' 
                      : 'focus:ring-green-500 focus:border-transparent'
                  } outline-none`}
                  placeholder="e.g., LAN1_5Mbps"
                />
              </FormField>
            </div>

            {/* Row 2: Rate Limit, Price & Validity */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <FormField label="Rate Limit" helperText="Upload/Download">
                <input
                  type="text"
                  value={formData.rateLimit}
                  onChange={(e) => handleChange('rateLimit', e.target.value)}
                  className={`bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 ${
                    isEditMode ? 'focus:ring-blue-500' : 'focus:ring-green-500'
                  } focus:border-transparent outline-none`}
                  placeholder="e.g., 5M/5M"
                />
              </FormField>

              <FormField
                label={<>Price (KSh) {isLocked && <Lock size={12} className="inline ml-1 text-amber-600" />}</>}
                required
                helperText={isLocked ? 'Locked — has active subscriptions' : 'Monthly price'}
              >
                <input
                  type="number"
                  required
                  min="0"
                  step="0.01"
                  value={formData.price}
                  onChange={(e) => handleChange('price', e.target.value)}
                  disabled={isLocked}
                  className={`w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 ${
                    isLocked
                      ? 'bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-slate-400 cursor-not-allowed'
                      : isEditMode 
                        ? 'focus:ring-blue-500' 
                        : 'focus:ring-green-500'
                  } focus:border-transparent outline-none`}
                  placeholder="e.g., 2000"
                />
              </FormField>

              <FormField
                label={<>Duration (Days) {isLocked && <Lock size={12} className="inline ml-1 text-amber-600" />}</>}
                required
                helperText={isLocked ? 'Locked — has active subscriptions' : 'Days valid'}
              >
                <input
                  type="number"
                  required
                  min="1"
                  value={formData.duration}
                  onChange={(e) => handleChange('duration', e.target.value)}
                  disabled={isLocked}
                  className={`w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 ${
                    isLocked
                      ? 'bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-slate-400 cursor-not-allowed'
                      : isEditMode 
                        ? 'focus:ring-blue-500' 
                        : 'focus:ring-green-500'
                  } focus:border-transparent outline-none`}
                  placeholder="e.g., 31"
                />
              </FormField>
            </div>
          </div>
        </div>
        </ModalBody>

        <ModalFooter>
          <Button variant="outline" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant={isEditMode ? 'primary' : 'success'}
            loading={loading}
          >
            {!loading && (isEditMode ? <Save className="w-4 h-4" /> : <Plus className="w-4 h-4" />)}
            {isEditMode ? 'Save Changes' : 'Create Package'}
          </Button>
        </ModalFooter>
      </form>
    </Modal>
  );
}
