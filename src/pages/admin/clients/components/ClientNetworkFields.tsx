import { Phone } from 'lucide-react';
import { FormField } from '@/components/ui';
import type { ClientFormData, ClientFormFieldChangeHandler, ClientFormFieldErrors } from './clientFormTypes';

interface ClientNetworkFieldsProps {
  formData: ClientFormData;
  fieldErrors: ClientFormFieldErrors;
  onPhoneChange: ClientFormFieldChangeHandler;
  onLocationChange: ClientFormFieldChangeHandler;
}

export default function ClientNetworkFields({
  formData,
  fieldErrors,
  onPhoneChange,
  onLocationChange,
}: ClientNetworkFieldsProps) {
  return (
    <>
      <FormField
        label="Phone Number"
        error={fieldErrors.phone}
        helperText="Format: 254XXXXXXXXX (12 digits total)"
      >
        <div className="relative">
          <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-slate-500" size={18} />
          <input
            id="phone"
            type="tel"
            value={formData.phone}
            onChange={onPhoneChange}
            placeholder="254712345678"
            maxLength={12}
            className={`bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 w-full pl-10 pr-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-colors font-mono ${
              fieldErrors.phone ? 'border-red-300 bg-red-50' : 'border-gray-300 dark:border-slate-600'
            }`}
          />
        </div>
      </FormField>

      <FormField
        label="Location"
        error={fieldErrors.location}
        helperText="Client's physical location (optional)"
      >
        <input
          id="location"
          type="text"
          value={formData.location}
          onChange={onLocationChange}
          placeholder="e.g. Nairobi, Karen"
          className={`bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-colors ${
            fieldErrors.location ? 'border-red-300 bg-red-50' : 'border-gray-300 dark:border-slate-600'
          }`}
        />
      </FormField>
    </>
  );
}
