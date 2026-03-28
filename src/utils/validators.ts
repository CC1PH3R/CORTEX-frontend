export const validateEmail = (email: string): string | null => {
  if (!email || email.trim() === '') {
    return 'Email is required';
  }
  
  // Validates: no consecutive dots, RFC 5321 local-part chars, proper domain labels, TLD ≥ 2 alpha chars
  const emailRegex = /^(?!.*\.{2})[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*\.[a-zA-Z]{2,}$/;
  if (!emailRegex.test(email)) {
    return 'Invalid email address';
  }
  
  return null;
};

export const validatePhone = (phone: string, required = true): string | null => {
  if (!phone || phone.trim() === '') {
    return required ? 'Phone number is required' : null;
  }
  
  if (phone.length !== 12) {
    return 'Phone must be in format 254XXXXXXXXX (12 digits)';
  }
  
  const phoneRegex = /^254[17]\d{8}$/;
  if (!phoneRegex.test(phone)) {
    return 'Invalid Kenyan phone number (must start with 2547 or 2541)';
  }
  
  return null;
};

interface PasswordOptions {
  minLength?: number;
  requireUppercase?: boolean;
  requireLowercase?: boolean;
  requireNumber?: boolean;
  requireSpecial?: boolean;
}

export const validatePassword = (password: string, options: PasswordOptions = {}): string | null => {
  const {
    minLength = 6,
    requireUppercase = false,
    requireLowercase = false,
    requireNumber = false,
    requireSpecial = false
  } = options;

  if (!password || password.trim() === '') {
    return 'Password is required';
  }
  
  if (password.length < minLength) {
    return `Password must be at least ${minLength} characters`;
  }
  
  if (requireUppercase && !/[A-Z]/.test(password)) {
    return 'Password must contain at least one uppercase letter';
  }
  
  if (requireLowercase && !/[a-z]/.test(password)) {
    return 'Password must contain at least one lowercase letter';
  }
  
  if (requireNumber && !/\d/.test(password)) {
    return 'Password must contain at least one number';
  }
  
  if (requireSpecial && !/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
    return 'Password must contain at least one special character';
  }
  
  return null;
};

export const validateRequired = (value: unknown, fieldName = 'This field'): string | null => {
  if (value === null || value === undefined || value === '' || (typeof value === 'string' && value.trim() === '')) {
    return `${fieldName} is required`;
  }
  return null;
};

export const validateMinLength = (value: string, min: number, fieldName = 'This field'): string | null => {
  if (!value) return null;
  
  if (value.length < min) {
    return `${fieldName} must be at least ${min} characters`;
  }
  
  return null;
};

export const validateMaxLength = (value: string, max: number, fieldName = 'This field'): string | null => {
  if (!value) return null;
  
  if (value.length > max) {
    return `${fieldName} must not exceed ${max} characters`;
  }
  
  return null;
};

interface NumberValidationOptions {
  min?: number;
  max?: number;
  integer?: boolean;
  positive?: boolean;
}

export const validateNumber = (value: string | number | null | undefined, options: NumberValidationOptions = {}): string | null => {
  const { min, max, integer = false, positive = false } = options;
  
  if (value === null || value === undefined || value === '') {
    return null; // Let validateRequired handle empty values
  }
  
  const num = Number(value);
  
  if (isNaN(num)) {
    return 'Must be a valid number';
  }
  
  if (integer && !Number.isInteger(num)) {
    return 'Must be a whole number';
  }
  
  if (positive && num <= 0) {
    return 'Must be greater than zero';
  }
  
  if (min !== undefined && num < min) {
    return `Must be at least ${min}`;
  }
  
  if (max !== undefined && num > max) {
    return `Must not exceed ${max}`;
  }
  
  return null;
};

export const validateAccount = (account: string): string | null => {
  if (!account || account.trim() === '') {
    return 'Account ID is required';
  }
  
  if (account.length < 3) {
    return 'Account ID must be at least 3 characters';
  }
  
  if (!/^[a-zA-Z0-9_-]+$/.test(account)) {
    return 'Account ID can only contain letters, numbers, hyphens and underscores';
  }
  
  return null;
};

export const validateUsername = (username: string): string | null => {
  if (!username || username.trim() === '') {
    return 'Username is required';
  }
  
  if (username.length < 3) {
    return 'Username must be at least 3 characters';
  }
  
  if (username.length > 50) {
    return 'Username must not exceed 50 characters';
  }
  
  if (!/^[a-zA-Z0-9 _-]+$/.test(username)) {
    return 'Username can only contain letters, numbers, spaces, hyphens and underscores';
  }
  
  return null;
};

export const validateUrl = (url: string, required = true): string | null => {
  if (!url || url.trim() === '') {
    return required ? 'URL is required' : null;
  }
  
  try {
    new URL(url);
    return null;
  } catch {
    return 'Invalid URL format';
  }
};

export const validateMatch = (value1: string, value2: string, fieldName = 'Values'): string | null => {
  if (value1 !== value2) {
    return `${fieldName} do not match`;
  }
  return null;
};
