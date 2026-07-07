import { Package as PackageIcon } from 'lucide-react';
import { FormField } from '@/components/ui';
import { formatCurrency } from '@/utils';
import type { Package } from '@/types/models';
import type { ClientFormData, ClientFormFieldChangeHandler, ClientFormFieldErrors } from './clientFormTypes';

interface ClientBillingFieldsProps {
  formData: ClientFormData;
  fieldErrors: ClientFormFieldErrors;
  packages: Package[];
  isEditMode: boolean;
  onPackageChange: ClientFormFieldChangeHandler;
}

export default function ClientBillingFields({
  formData,
  fieldErrors,
  packages,
  isEditMode,
  onPackageChange,
}: ClientBillingFieldsProps) {
  return (
    <>
      <FormField
        label="Package"
        required
        error={fieldErrors.packageId}
        helperText={formData.packageId ? `Router Profile: ${packages.find((p) => p.id === parseInt(formData.packageId))?.profileName}` : undefined}
      >
        <div className="relative">
          <PackageIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-slate-500" size={18} />
          <select
            id="package"
            required
            value={formData.packageId}
            onChange={onPackageChange}
            className={`w-full pl-10 pr-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white dark:bg-slate-800 transition-colors ${
              fieldErrors.packageId ? 'border-red-300 bg-red-50' : 'border-gray-300 dark:border-slate-600'
            }`}
          >
            <option value="">Select a package</option>
            {packages.map((pkg) => (
              <option key={pkg.id} value={pkg.id}>
                {pkg.displayName || pkg.profileName || 'Unknown Package'} | {pkg.speed}Mbps - {formatCurrency(pkg.price, 'KSH', 0)}
              </option>
            ))}
          </select>
        </div>
      </FormField>

      {!isEditMode && (
        <FormField label="Service Type" helperText="Default service type for all clients">
          <input
            id="service"
            type="text"
            value="PPPoE"
            readOnly
            className="w-full px-4 py-2.5 border border-gray-300 dark:border-slate-600 rounded-lg bg-gray-50 dark:bg-slate-900/50 text-gray-600 dark:text-slate-400 cursor-not-allowed"
          />
        </FormField>
      )}
    </>
  );
}
