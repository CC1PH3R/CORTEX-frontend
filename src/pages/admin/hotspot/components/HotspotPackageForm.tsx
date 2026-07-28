import { useEffect, useState } from 'react';
import axios from 'axios';
import { AlertCircle, Plus, Save } from 'lucide-react';
import { Modal, ModalHeader, ModalBody, ModalFooter } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Checkbox, FormField } from '@/components/ui/Form';
import useToast from '@/hooks/useToast';
import HotspotAdminService, {
  type CreateHotspotPackageInput,
  type HotspotAdminPackage,
} from '@/services/admin/hotspot.service';

type DurationUnit = 'minutes' | 'hours' | 'days';

interface HotspotPackageFormProps {
  isOpen: boolean;
  pkg?: HotspotAdminPackage | null;
  onClose: () => void;
  onSuccess: () => void;
}

interface FormState {
  name: string;
  durationValue: string;
  durationUnit: DurationUnit;
  speed: string;
  profileName: string;
  price: string;
  isActive: boolean;
}

function normalizeUnit(unit: string | null | undefined): DurationUnit {
  const u = (unit || 'minutes').toLowerCase();
  if (u.startsWith('hour')) return 'hours';
  if (u.startsWith('day')) return 'days';
  return 'minutes';
}

/** DB stores duration as minutes; durationUnit is display metadata. */
function toMinutes(value: number, unit: DurationUnit): number {
  if (unit === 'hours') return Math.round(value * 60);
  if (unit === 'days') return Math.round(value * 60 * 24);
  return Math.round(value);
}

function fromStoredMinutes(
  minutes: number,
  unitRaw: string | null | undefined
): { value: string; unit: DurationUnit } {
  const unit = normalizeUnit(unitRaw);
  if (unit === 'hours') {
    return { value: String(minutes / 60), unit };
  }
  if (unit === 'days') {
    return { value: String(minutes / (60 * 24)), unit };
  }
  return { value: String(minutes), unit: 'minutes' };
}

function emptyForm(): FormState {
  return {
    name: '',
    durationValue: '60',
    durationUnit: 'minutes',
    speed: '',
    profileName: '',
    price: '',
    isActive: true,
  };
}

function formFromPackage(pkg: HotspotAdminPackage): FormState {
  const duration = fromStoredMinutes(pkg.duration, pkg.durationUnit);
  return {
    name: pkg.name || '',
    durationValue: duration.value,
    durationUnit: duration.unit,
    speed: pkg.speed || '',
    profileName: pkg.profileName || '',
    price: String(pkg.price ?? ''),
    isActive: pkg.isActive !== false,
  };
}

function extractFormError(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as
      | { error?: string; message?: string; errors?: Array<{ msg?: string }> }
      | undefined;
    if (Array.isArray(data?.errors) && data.errors.length > 0) {
      return (
        data.errors
          .map((e) => e.msg)
          .filter(Boolean)
          .join('; ') || fallback
      );
    }
    return data?.error || data?.message || fallback;
  }
  if (error instanceof Error) return error.message;
  return fallback;
}

/**
 * Create / edit hotspot plan — compact layout matching PPPoE PackageForm.
 * Duration is sent as minutes; durationUnit is for portal labels. Currency defaults to KES.
 */
export default function HotspotPackageForm({
  isOpen,
  pkg,
  onClose,
  onSuccess,
}: HotspotPackageFormProps): React.JSX.Element {
  const isEditMode = pkg != null;
  const toast = useToast();
  const [formData, setFormData] = useState<FormState>(emptyForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const focusRing = isEditMode ? 'focus:ring-blue-500' : 'focus:ring-green-500';
  const inputClass = `bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 ${focusRing} focus:border-transparent outline-none disabled:bg-gray-100 dark:disabled:bg-slate-700 disabled:cursor-not-allowed`;

  useEffect(() => {
    if (!isOpen) return;
    setFormData(pkg ? formFromPackage(pkg) : emptyForm());
    setError('');
    setLoading(false);
  }, [isOpen, pkg?.id]);

  const handleChange = <K extends keyof FormState>(field: K, value: FormState[K]) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const durationNum = Number(formData.durationValue);
    const priceNum = Number(formData.price);
    const name = formData.name.trim();
    const profileName = formData.profileName.trim();
    const speed = formData.speed.trim();

    if (!name || !profileName || !speed) {
      setError('Name, profile name, and speed are required.');
      setLoading(false);
      return;
    }
    if (!Number.isFinite(durationNum) || durationNum <= 0) {
      setError('Duration must be greater than zero.');
      setLoading(false);
      return;
    }
    if (!Number.isFinite(priceNum) || priceNum <= 0) {
      setError('Price must be greater than zero.');
      setLoading(false);
      return;
    }

    const durationMinutes = toMinutes(durationNum, formData.durationUnit);
    if (!Number.isFinite(durationMinutes) || durationMinutes < 1) {
      setError('Duration must resolve to at least 1 minute.');
      setLoading(false);
      return;
    }

    const payload: CreateHotspotPackageInput = {
      name,
      duration: durationMinutes,
      durationUnit: formData.durationUnit,
      speed,
      profileName,
      price: priceNum,
      currency: 'KES',
      isActive: formData.isActive,
    };

    try {
      if (isEditMode) {
        await HotspotAdminService.updatePackage(pkg.id, payload);
        toast.success(`Hotspot package "${name}" updated`);
      } else {
        await HotspotAdminService.createPackage(payload);
        toast.success(`Hotspot package "${name}" created`);
      }
      onSuccess();
    } catch (err) {
      setError(extractFormError(err, 'Failed to save hotspot package'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="md" showCloseButton={!loading}>
      <ModalHeader>
        <h2 className="text-xl font-semibold text-gray-900 dark:text-slate-100">
          {isEditMode ? 'Edit Hotspot Package' : 'Create Hotspot Package'}
        </h2>
      </ModalHeader>

      <form onSubmit={(e) => void handleSubmit(e)}>
        <ModalBody>
          <div className="space-y-6">
            {!isEditMode && (
              <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4 flex gap-3">
                <AlertCircle className="w-5 h-5 text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-green-700 dark:text-green-300">
                  Profile name must match a MikroTik hotspot user profile on the router.
                </p>
              </div>
            )}

            {error && (
              <div
                className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4"
                role="alert"
              >
                <p className="text-sm text-red-700 dark:text-red-300">{error}</p>
              </div>
            )}

            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField label="Name" required helperText="Shown on captive portal">
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => handleChange('name', e.target.value)}
                    className={inputClass}
                    placeholder="e.g. 1 Hour"
                    disabled={loading}
                  />
                </FormField>

                <FormField
                  label="Profile Name"
                  required
                  helperText="MikroTik hotspot profile"
                >
                  <input
                    type="text"
                    required
                    value={formData.profileName}
                    onChange={(e) => handleChange('profileName', e.target.value)}
                    className={inputClass}
                    placeholder="e.g. hs-1h"
                    disabled={loading}
                  />
                </FormField>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <FormField label="Duration" required>
                  <input
                    type="number"
                    required
                    min="0.01"
                    step="any"
                    value={formData.durationValue}
                    onChange={(e) => handleChange('durationValue', e.target.value)}
                    className={inputClass}
                    placeholder="60"
                    disabled={loading}
                  />
                </FormField>

                <FormField label="Unit" required>
                  <select
                    value={formData.durationUnit}
                    onChange={(e) =>
                      handleChange('durationUnit', e.target.value as DurationUnit)
                    }
                    className={inputClass}
                    disabled={loading}
                  >
                    <option value="minutes">Minutes</option>
                    <option value="hours">Hours</option>
                    <option value="days">Days</option>
                  </select>
                </FormField>

                <FormField label="Speed" required helperText="Display label">
                  <input
                    type="text"
                    required
                    value={formData.speed}
                    onChange={(e) => handleChange('speed', e.target.value)}
                    className={inputClass}
                    placeholder="5 Mbps"
                    disabled={loading}
                  />
                </FormField>

                <FormField label="Price (KES)" required>
                  <input
                    type="number"
                    required
                    min="0.01"
                    step="0.01"
                    value={formData.price}
                    onChange={(e) => handleChange('price', e.target.value)}
                    className={inputClass}
                    placeholder="20"
                    disabled={loading}
                  />
                </FormField>
              </div>

              <Checkbox
                checked={formData.isActive}
                onChange={(e) => handleChange('isActive', e.target.checked)}
                label="Active on captive portal"
                disabled={loading}
              />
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
