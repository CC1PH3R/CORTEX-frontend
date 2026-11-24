import { formatDistanceToNow, isValid } from 'date-fns';

export const formatDate = (date: string | Date | null | undefined, format = 'full'): string => {
  if (!date) return 'N/A';
  
  try {
    const dateObj = new Date(date);
    
    if (isNaN(dateObj.getTime())) {
      return 'Invalid Date';
    }

    switch (format) {
      case 'full':
        return dateObj.toLocaleString('en-US', {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        });
      
      case 'short':
        return dateObj.toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'short',
          day: 'numeric'
        });
      
      case 'time':
        return dateObj.toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit'
        });
      
      case 'date':
        return dateObj.toLocaleDateString('en-US', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit'
        });

      case 'dayMonth':
        return dateObj.toLocaleDateString('en-US', {
          month: 'short',
          day: '2-digit'
        });

      case 'monthYear':
        return dateObj.toLocaleDateString('en-US', {
          month: 'short',
          year: '2-digit'
        });

      case 'chart':
        return dateObj.toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric'
        });
      
      case 'relative':
        return formatRelativeTime(dateObj);
      
      case 'timestamp':
        return dateObj.toLocaleString('en-US', {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit'
        });
      
      default:
        return dateObj.toLocaleDateString('en-US');
    }
  } catch (error) {
    console.error('Date formatting error:', error);
    return 'Invalid Date';
  }
};

export const formatRelativeTime = (date: Date): string => {
  if (!isValid(date)) return 'Invalid Date';
  return formatDistanceToNow(date, { addSuffix: true });
};

export const formatCurrency = (amount: number | null | undefined, currency = 'KSH', decimals = 2): string => {
  if (amount === null || amount === undefined) {
    return decimals > 0 ? 'KSH 0.00' : 'KSH 0';
  }
  
  const formattedAmount = Number(amount).toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  });

  if (currency === 'KSH') {
    return `KSH ${formattedAmount}`;
  }

  return `${currency} ${formattedAmount}`;
};

export const formatCompactNumber = (number: number | null | undefined): string => {
  if (number === null || number === undefined) return '0';

  const value = Number(number);
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(1)}K`;
  return formatNumber(value, 0);
};

export const formatNumber = (number: number | null | undefined, decimals = 0): string => {
  if (number === null || number === undefined) return '0';
  
  return Number(number).toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  });
};

export const formatPhone = (phone: string | null | undefined): string => {
  if (!phone) return 'N/A';
  
  const cleaned = phone.replace(/\D/g, '');
  
  // Format as 254 XXX XXX XXX
  if (cleaned.length === 12 && cleaned.startsWith('254')) {
    return `${cleaned.slice(0, 3)} ${cleaned.slice(3, 6)} ${cleaned.slice(6, 9)} ${cleaned.slice(9)}`;
  }
  
  return phone;
};

//
// Yoh remember africa's talking sms format +254 
// Remember to prepend +254 in sms sending functions if not already included in the phone number.
//

export const formatDuration = (days: number): string => {
  if (!days) return '0 days';
  
  if (days < 30) {
    return `${days} day${days > 1 ? 's' : ''}`;
  } else if (days < 365) {
    const months = Math.floor(days / 30);
    const remainingDays = days % 30;
    return remainingDays > 0 
      ? `${months} month${months > 1 ? 's' : ''} ${remainingDays} day${remainingDays > 1 ? 's' : ''}`
      : `${months} month${months > 1 ? 's' : ''}`;
  } else {
    const years = Math.floor(days / 365);
    return `${years} year${years > 1 ? 's' : ''}`;
  }
};

export const formatFileSize = (bytes: number): string => {
  if (!bytes || bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
};

export const formatPercentage = (value: number | null | undefined, decimals = 1): string => {
  if (value === null || value === undefined) return '0%';
  return `${Number(value).toFixed(decimals)}%`;
};

export const getDaysRemaining = (endDate: string | Date | null | undefined): number | null => {
  if (!endDate) return null;
  
  try {
    const end = new Date(endDate);
    const now = new Date();
    const diffTime = end.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  } catch {
    return null;
  }
};

export const formatBalance = (balance: number | string | null | undefined): string => {
  if (balance === undefined || balance === null) return '0.00';
  const parsed = parseFloat(String(balance));
  if (isNaN(parsed)) return '0.00';
  return parsed.toFixed(2);
};

/** Router and API account fields are not always strings. Numbers are real names; anything else is not comparable. */
export function asAccountText(value: unknown): string {
  if (typeof value === 'string') return value;
  if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  return '';
}

export const accountsMatch = (a: unknown, b: unknown): boolean => {
  const left = asAccountText(a);
  const right = asAccountText(b);
  if (!left.trim() || !right.trim()) return false;
  return left.toLowerCase() === right.toLowerCase();
};
