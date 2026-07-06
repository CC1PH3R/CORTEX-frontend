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
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();

  if (diffMs < 0) {
    const absDiffSec = Math.floor(-diffMs / 1000);
    const absDiffMin = Math.floor(absDiffSec / 60);
    const absDiffHour = Math.floor(absDiffMin / 60);
    const absDiffDay = Math.floor(absDiffHour / 24);

    if (absDiffSec < 60) return 'In a moment';
    if (absDiffMin < 60) return `In ${absDiffMin} minute${absDiffMin > 1 ? 's' : ''}`;
    if (absDiffHour < 24) return `In ${absDiffHour} hour${absDiffHour > 1 ? 's' : ''}`;
    if (absDiffDay < 7) return `In ${absDiffDay} day${absDiffDay > 1 ? 's' : ''}`;
    const absDiffWeek = Math.floor(absDiffDay / 7);
    if (absDiffDay < 30) return `In ${absDiffWeek} week${absDiffWeek > 1 ? 's' : ''}`;
    const absDiffMonth = Math.floor(absDiffDay / 30);
    if (absDiffDay < 365) return `In ${absDiffMonth} month${absDiffMonth > 1 ? 's' : ''}`;
    const absDiffYear = Math.floor(absDiffDay / 365);
    return `In ${absDiffYear} year${absDiffYear > 1 ? 's' : ''}`;
  }

  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHour = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHour / 24);

  if (diffSec < 60) return 'Just now';
  if (diffMin < 60) return `${diffMin} minute${diffMin > 1 ? 's' : ''} ago`;
  if (diffHour < 24) return `${diffHour} hour${diffHour > 1 ? 's' : ''} ago`;
  if (diffDay < 7) return `${diffDay} day${diffDay > 1 ? 's' : ''} ago`;
  if (diffDay < 30) return `${Math.floor(diffDay / 7)} week${Math.floor(diffDay / 7) > 1 ? 's' : ''} ago`;
  if (diffDay < 365) return `${Math.floor(diffDay / 30)} month${Math.floor(diffDay / 30) > 1 ? 's' : ''} ago`;
  return `${Math.floor(diffDay / 365)} year${Math.floor(diffDay / 365) > 1 ? 's' : ''} ago`;
};

export const formatCurrency = (amount: number | null | undefined, currency = 'KSH', decimals = 2): string => {
  if (amount === null || amount === undefined) return currency === 'KSH' ? 'KSh 0.00' : '0.00';
  
  const formattedAmount = Number(amount).toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  });

  return currency === 'KSH' ? `KSh ${formattedAmount}` : `${currency} ${formattedAmount}`;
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

export const accountsMatch = (a: string, b: string): boolean =>
  a.toLowerCase() === b.toLowerCase();
