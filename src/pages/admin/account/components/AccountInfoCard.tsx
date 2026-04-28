import { Mail, Calendar, Shield } from 'lucide-react';
import { formatDate } from '../../../../utils/formatters';

const ROLE_COLORS = {
  SUPER_ADMIN: 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300',
  ADMIN:       'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300',
  DEFAULT:     'bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-slate-300',
};

// Semantic color per field — each icon carries a distinct meaning signal
const INFO_ITEMS = [
  {
    icon: Mail,
    label: 'Email',
    iconBg: 'bg-blue-50 dark:bg-blue-900/30',
    iconColor: 'text-blue-500 dark:text-blue-400',
  },
  {
    icon: Shield,
    label: 'Role',
    iconBg: 'bg-purple-50 dark:bg-purple-900/30',
    iconColor: 'text-purple-500 dark:text-purple-400',
  },
  {
    icon: Calendar,
    label: 'Account Created',
    iconBg: 'bg-green-50 dark:bg-green-900/30',
    iconColor: 'text-green-500 dark:text-green-400',
  },
];

const AccountInfoCard = ({ accountInfo, loading }: { accountInfo?: { username: string; email: string; role: string; createdAt: string }; loading?: boolean }) => {
  if (loading) {
    return (
      <div className="bg-white dark:bg-slate-800 rounded-lg border border-gray-200 dark:border-slate-700 p-6 animate-pulse">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-14 h-14 rounded-full bg-gray-200 dark:bg-slate-600" />
          <div className="space-y-2">
            <div className="h-4 bg-gray-200 dark:bg-slate-600 rounded w-32" />
            <div className="h-3 bg-gray-100 dark:bg-slate-700 rounded w-20" />
          </div>
        </div>
        <div className="space-y-3">
          {[1, 2, 3].map(i => (
            <div key={i} className="flex items-center gap-3">
              <div className="w-8 h-8 bg-gray-100 dark:bg-slate-700 rounded-lg" />
              <div className="space-y-1.5 flex-1">
                <div className="h-2.5 bg-gray-100 dark:bg-slate-700 rounded w-16" />
                <div className="h-3.5 bg-gray-200 dark:bg-slate-600 rounded w-40" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!accountInfo) return null;

  const initial = (accountInfo.username?.[0] ?? '?').toUpperCase();
  const roleKey = accountInfo.role?.toUpperCase();
  const roleColor = (ROLE_COLORS as Record<string, string>)[roleKey] ?? ROLE_COLORS.DEFAULT;

  const values: Record<string, string> = {
    'Email': accountInfo.email,
    'Role': roleKey,
    'Account Created': formatDate(accountInfo.createdAt),
  };

  return (
    <div className="bg-white dark:bg-slate-800 rounded-lg border border-gray-200 dark:border-slate-700 p-6 h-full">
      {/* Avatar + name */}
      <div className="flex items-center gap-4 mb-6">
        <div className="w-14 h-14 rounded-full bg-blue-600 flex items-center justify-center shrink-0">
          <span className="text-2xl font-bold text-white">{initial}</span>
        </div>
        <div>
          <p className="text-lg font-semibold text-gray-900 dark:text-slate-100">{accountInfo.username}</p>
          <span className={`inline-block text-xs font-medium px-2 py-0.5 rounded-full mt-0.5 ${roleColor}`}>
            {roleKey}
          </span>
        </div>
      </div>

      {/* Info list — vertical, each item with a semantic-colored icon */}
      <div className="space-y-3">
        {INFO_ITEMS.map(({ icon: Icon, label, iconBg, iconColor }) => (
          <div key={label} className="flex items-center gap-3">
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${iconBg}`}>
              <Icon size={15} className={iconColor} />
            </div>
            <div>
              <p className="text-xs text-gray-400 dark:text-slate-500 leading-none mb-0.5">{label}</p>
              <p className="text-sm font-medium text-gray-900 dark:text-slate-100">{values[label]}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AccountInfoCard;
