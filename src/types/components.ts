import type { ReactNode, MouseEvent, ChangeEvent } from 'react';

// Button
export type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'success' | 'warning' | 'ghost' | 'outline';
export type ButtonSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

export interface ButtonProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  disabled?: boolean;
  type?: 'button' | 'submit' | 'reset';
  onClick?: (e: MouseEvent<HTMLButtonElement>) => void;
  children?: ReactNode;
  className?: string;
  icon?: ReactNode;
  iconPosition?: 'left' | 'right';
}

// Modal
export type ModalSize = 'sm' | 'md' | 'lg' | 'xl' | 'full';

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  children: ReactNode;
  size?: ModalSize;
  closeOnBackdrop?: boolean;
  closeOnEscape?: boolean;
  showCloseButton?: boolean;
  className?: string;
}

export interface ModalSectionProps {
  children: ReactNode;
  className?: string;
}

// Table
export interface TableProps {
  children: ReactNode;
  className?: string;
}

export interface TableRowProps {
  children: ReactNode;
  hoverable?: boolean;
  onClick?: () => void;
  className?: string;
}

// Pagination
export interface PaginationProps {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
  onPageChange: (page: number) => void;
  className?: string;
}

// Form Components
export interface InputProps {
  type?: string;
  name?: string;
  value?: string | number;
  onChange?: (e: ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
  hasError?: boolean;
  className?: string;
}

export interface SelectOption {
  value: string | number;
  label: string;
}

export interface SelectProps {
  name?: string;
  value?: string | number;
  onChange?: (e: ChangeEvent<HTMLSelectElement>) => void;
  options: SelectOption[];
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
  hasError?: boolean;
  className?: string;
}

export interface TextareaProps {
  name?: string;
  value?: string;
  onChange?: (e: ChangeEvent<HTMLTextAreaElement>) => void;
  placeholder?: string;
  rows?: number;
  disabled?: boolean;
  required?: boolean;
  hasError?: boolean;
  className?: string;
}

export interface CheckboxProps {
  name?: string;
  checked?: boolean;
  onChange?: (e: ChangeEvent<HTMLInputElement>) => void;
  label?: string;
  disabled?: boolean;
  className?: string;
}

export interface FormFieldProps {
  label?: ReactNode;
  error?: string;
  required?: boolean;
  helperText?: ReactNode;
  children: ReactNode;
  className?: string;
}

export interface FormGroupProps {
  title?: string;
  description?: string;
  children: ReactNode;
  className?: string;
}

// Badge
export type BadgeVariant = 'success' | 'danger' | 'warning' | 'info' | 'default' | 'purple' | 'orange';
export type BadgeSize = 'sm' | 'md' | 'lg';

export interface BadgeProps {
  variant?: BadgeVariant;
  size?: BadgeSize;
  icon?: ReactNode;
  dot?: boolean;
  children: ReactNode;
  className?: string;
}

export interface StatusBadgeProps {
  status: string;
  customMapping?: Record<string, { variant: BadgeVariant; icon?: ReactNode; label?: string }>;
  size?: BadgeSize;
}

// Card
export interface CardProps {
  children: ReactNode;
  hoverable?: boolean;
  clickable?: boolean;
  onClick?: () => void;
  className?: string;
}

export interface CardHeaderProps {
  title?: string;
  subtitle?: string;
  children?: ReactNode;
  actions?: ReactNode;
  className?: string;
}

export interface CardBodyProps {
  children: ReactNode;
  noPadding?: boolean;
  className?: string;
}

export interface CardFooterProps {
  children: ReactNode;
  className?: string;
}
