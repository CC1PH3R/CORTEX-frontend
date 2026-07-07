import type { ClientFormData, ClientFormFieldErrors } from './clientFormTypes';

export function validateClientForm(formData: ClientFormData, isEditMode: boolean): ClientFormFieldErrors {
  const errors: ClientFormFieldErrors = {};

  if (!isEditMode) {
    if (!formData.account.trim()) {
      errors.account = 'Account ID is required';
    } else if (formData.account.length < 3) {
      errors.account = 'Account must be at least 3 characters';
    } else if (!/^[a-zA-Z0-9_-]+$/.test(formData.account)) {
      errors.account = 'Account can only contain letters, numbers, hyphens and underscores';
    }
  }

  if (formData.username && formData.username.length < 3) {
    errors.username = 'Username must be at least 3 characters';
  } else if (formData.username && formData.username.length > 50) {
    errors.username = 'Username cannot exceed 50 characters';
  } else if (formData.username && !/^[a-zA-Z0-9 _-]+$/.test(formData.username)) {
    errors.username = 'Username can only contain letters, numbers, spaces, hyphens and underscores';
  } else if (!formData.username) {
    errors.username = 'Username cannot be empty';
  }

  if (!isEditMode) {
    if (!formData.password.trim()) {
      errors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      errors.password = 'Password must be at least 6 characters';
    }
  } else if (formData.password && formData.password.length < 6) {
    errors.password = 'Password must be at least 6 characters';
  }

  if (formData.phone && formData.phone.length !== 12) {
    errors.phone = 'Phone must be in format 254XXXXXXXXX (12 digits)';
  } else if (formData.phone && !/^254[17]\d{8}$/.test(formData.phone)) {
    errors.phone = 'Invalid Kenyan phone number (must start with 2547 or 2541)';
  }

  if (!formData.packageId) {
    errors.packageId = 'Please select a package';
  }

  return errors;
}

type ApiError = {
  response?: {
    status?: number;
    data?: {
      error?: string;
      message?: string;
      field?: string;
      errors?: Array<{ path?: string; msg?: string }>;
    };
  };
};

export function mapClientFormApiError(error: unknown, isEditMode: boolean): { error: string; fieldErrors: ClientFormFieldErrors } {
  const err = error as ApiError;
  const fieldErrors: ClientFormFieldErrors = {};

  if (err.response?.data?.errors && Array.isArray(err.response.data.errors)) {
    err.response.data.errors.forEach((e) => {
      if (e.path) {
        fieldErrors[e.path] = e.msg ?? '';
      }
    });
    if (Object.keys(fieldErrors).length > 0) {
      return { error: 'Please fix the highlighted errors', fieldErrors };
    }
  }

  if (err.response?.status === 403) {
    return {
      error: err.response.data?.message || 'Cannot change package while client has an active subscription',
      fieldErrors,
    };
  }

  if (err.response?.data?.error) {
    const errorMsg = err.response.data.error;
    const errorField = err.response.data.field;

    if (errorField) {
      return { error: 'Please correct the highlighted field', fieldErrors: { [errorField]: errorMsg } };
    }

    if (errorMsg.toLowerCase().includes('phone') || errorMsg.toLowerCase().includes('phone number')) {
      return { error: 'Please correct the highlighted field', fieldErrors: { phone: errorMsg } };
    }
    if (errorMsg.toLowerCase().includes('account')) {
      return { error: 'Please correct the highlighted field', fieldErrors: { account: errorMsg } };
    }
    if (errorMsg.toLowerCase().includes('username')) {
      return { error: 'Please correct the highlighted field', fieldErrors: { username: errorMsg } };
    }
    if (errorMsg.toLowerCase().includes('package')) {
      return { error: 'Please correct the highlighted field', fieldErrors: { packageId: errorMsg } };
    }
    return { error: errorMsg, fieldErrors };
  }

  if (err.response?.status === 409) {
    const errorMsg = err.response?.data?.error || 'Client already exists or phone number is in use';
    if (errorMsg.toLowerCase().includes('phone')) {
      return { error: 'Please correct the highlighted field', fieldErrors: { phone: errorMsg } };
    }
    if (errorMsg.toLowerCase().includes('account')) {
      return { error: 'Please correct the highlighted field', fieldErrors: { account: errorMsg } };
    }
    return { error: errorMsg, fieldErrors };
  }

  if (err.response?.status === 404) {
    return { error: 'Please select a different package.', fieldErrors: { packageId: 'Package not found' } };
  }

  return {
    error: `Failed to ${isEditMode ? 'update' : 'create'} client. Please try again.`,
    fieldErrors,
  };
}
