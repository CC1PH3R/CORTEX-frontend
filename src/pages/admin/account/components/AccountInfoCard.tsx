import { Mail, Calendar, Shield } from 'lucide-react';
import { formatDate } from '../../../../utils/formatters';

const ROLE_COLORS = {
  SUPER_ADMIN: 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300',
  ADMIN:       'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300',
  DEFAULT:     'bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-slate-300',
};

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
        <div className="grid grid-cols-2 gap-4">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="space-y-1.5">
              <div className="h-2.5 bg-gray-100 dark:bg-slate-700 rounded w-16" />
              <div className="h-3.5 bg-gray-200 dark:bg-slate-600 rounded w-28" />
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

  const infoItems = [
    { icon: Mail,     label: 'Email',           value: accountInfo.email },
    { icon: Shield,   label: 'Role',            value: roleKey },
    { icon: Calendar, label: 'Account Created', value: formatDate(accountInfo.createdAt) },
  ];

  return (
    <div className="bg-white dark:bg-slate-800 rounded-lg border border-gray-200 dark:border-slate-700 p-6">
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

      {/* Info grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {infoItems.map((item) => (
          <div key={item.label} className="flex items-start gap-2.5">
            <div className="p-1.5 bg-gray-100 dark:bg-slate-700 rounded-md mt-0.5">
              <item.icon size={14} className="text-gray-500 dark:text-slate-400" />
            </div>
            <div>
              <p className="text-xs text-gray-400 dark:text-slate-500">{item.label}</p>
              <p className="text-sm font-medium text-gray-900 dark:text-slate-100 mt-0.5">{item.value}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AccountInfoCard;
