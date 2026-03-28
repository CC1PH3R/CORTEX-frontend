export const STATUS_COLORS = {
  success: {
    bg: 'bg-green-100',
    text: 'text-green-800',
    border: 'border-green-200',
    dot: 'bg-green-600'
  },
  danger: {
    bg: 'bg-red-100',
    text: 'text-red-800',
    border: 'border-red-200',
    dot: 'bg-red-600'
  },
  warning: {
    bg: 'bg-yellow-100',
    text: 'text-yellow-800',
    border: 'border-yellow-200',
    dot: 'bg-yellow-600'
  },
  info: {
    bg: 'bg-blue-100',
    text: 'text-blue-800',
    border: 'border-blue-200',
    dot: 'bg-blue-600'
  },
  default: {
    bg: 'bg-gray-100',
    text: 'text-gray-800',
    border: 'border-gray-200',
    dot: 'bg-gray-600'
  }
};

export const DATE_FORMATS = {
  FULL: 'full',
  SHORT: 'short',
  TIME: 'time',
  DATE: 'date',
  RELATIVE: 'relative',
  TIMESTAMP: 'timestamp'
};

export const VALIDATION_RULES = {
  PASSWORD_MIN_LENGTH: 6,
  USERNAME_MIN_LENGTH: 3,
  USERNAME_MAX_LENGTH: 50,
  ACCOUNT_MIN_LENGTH: 3,
  PHONE_LENGTH: 12,
  PHONE_PREFIXES: ['2547', '2541']
};

export const PAGINATION_DEFAULTS = {
  PAGE_SIZE: 10,
  PAGE_SIZES: [5, 10, 20, 50, 100],
  MAX_PAGE_SIZE: 100
};

export const TABLE_DEFAULTS = {
  SORT_DIRECTION: {
    ASC: 'asc',
    DESC: 'desc'
  },
  EMPTY_MESSAGE: 'No data available'
};

export const MODAL_SIZES = {
  SM: 'max-w-md',
  MD: 'max-w-2xl',
  LG: 'max-w-4xl',
  XL: 'max-w-6xl',
  FULL: 'max-w-full'
};

export const BUTTON_VARIANTS = {
  PRIMARY: 'primary',
  SECONDARY: 'secondary',
  DANGER: 'danger',
  SUCCESS: 'success',
  WARNING: 'warning',
  GHOST: 'ghost',
  OUTLINE: 'outline'
};

export const BADGE_VARIANTS = {
  SUCCESS: 'success',
  DANGER: 'danger',
  WARNING: 'warning',
  INFO: 'info',
  DEFAULT: 'default',
  PURPLE: 'purple',
  ORANGE: 'orange'
};

export const COMPONENT_SIZES = {
  XS: 'xs',
  SM: 'sm',
  MD: 'md',
  LG: 'lg',
  XL: 'xl'
};

export const API_ERRORS = {
  NETWORK_ERROR: 'Network error. Please check your connection.',
  UNAUTHORIZED: 'Unauthorized. Please log in again.',
  FORBIDDEN: 'You do not have permission to perform this action.',
  NOT_FOUND: 'Resource not found.',
  SERVER_ERROR: 'Server error. Please try again later.',
  VALIDATION_ERROR: 'Validation error. Please check your input.',
  UNKNOWN_ERROR: 'An unknown error occurred.'
};

export const TOAST_DURATION = {
  SHORT: 3000,
  MEDIUM: 5000,
  LONG: 8000
};

export const SUBSCRIPTION_TIERS = {
  BASIC: 'basic',
  STANDARD: 'standard',
  PREMIUM: 'premium',
  ENTERPRISE: 'enterprise'
};

export const USER_ROLES = {
  SUPER_ADMIN: 'superadmin',
  ADMIN: 'admin',
  USER: 'user'
};

export const SERVICE_TYPES = {
  PPPOE: 'pppoe',
  HOTSPOT: 'hotspot',
  STATIC: 'static'
};
