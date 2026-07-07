import { Lock, User } from 'lucide-react';
import { FormField } from '@/components/ui';
import type { ClientFormData, ClientFormFieldChangeHandler, ClientFormFieldErrors } from './clientFormTypes';

interface ClientBasicFieldsProps {
  formData: ClientFormData;
  fieldErrors: ClientFormFieldErrors;
  isEditMode: boolean;
  onAccountChange: ClientFormFieldChangeHandler;
  onUsernameChange: ClientFormFieldChangeHandler;
  onPasswordChange: ClientFormFieldChangeHandler;
}

export default function ClientBasicFields({
  formData,
  fieldErrors,
  isEditMode,
  onAccountChange,
  onUsernameChange,
  onPasswordChange,
}: ClientBasicFieldsProps) {
  return (
    <>
      <FormField
        label="Account ID"
        required={!isEditMode}
        error={fieldErrors.account}
        helperText={isEditMode ? 'Account ID cannot be changed after creation' : 'MikroTik PPPoE Account ID (e.g, NET001, PPP-001)'}
      >
        <div className="relative">
          <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-slate-500" size={18} />
          <input
            id="name"
            type="text"
            required={!isEditMode}
            value={formData.account}
            onChange={onAccountChange}
            placeholder="e.g. NET001"
            disabled={isEditMode}
            className={`w-full pl-10 pr-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-colors ${
              isEditMode
                ? 'bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-slate-400 cursor-not-allowed'
                : fieldErrors.account
                  ? 'bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 border-red-300'
                  : 'bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 border-gray-300 dark:border-slate-600'
            }`}
          />
        </div>
      </FormField>

      <FormField
        label="Username"
        required
        error={fieldErrors.username}
        helperText="Client name (can include spaces)"
      >
        <div className="relative">
          <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-slate-500" size={18} />
          <input
            id="username"
            type="text"
            value={formData.username}
            onChange={onUsernameChange}
            placeholder="e.g. John Doe"
            className={`bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 w-full pl-10 pr-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-colors ${
              fieldErrors.username ? 'border-red-300 bg-red-50' : 'border-gray-300 dark:border-slate-600'
            }`}
          />
        </div>
      </FormField>

      {!isEditMode && (
        <FormField
          label="Password"
          required
          error={fieldErrors.password}
          helperText="Minimum 6 characters"
        >
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-slate-500" size={18} />
            <input
              id="password"
              type="text"
              required
              value={formData.password}
              onChange={onPasswordChange}
              placeholder="Enter secure password"
              className={`bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 w-full pl-10 pr-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-colors ${
                fieldErrors.password ? 'border-red-300 bg-red-50' : 'border-gray-300 dark:border-slate-600'
              }`}
            />
          </div>
        </FormField>
      )}
    </>
  );
}
