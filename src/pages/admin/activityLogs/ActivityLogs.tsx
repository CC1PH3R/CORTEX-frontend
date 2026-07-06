import { useState, useEffect } from 'react';
import type { ElementType } from 'react';
import { Shield, CheckCircle, XCircle, LogOut, RefreshCw, Clock, Monitor, MapPin } from 'lucide-react';
import AuditLogService from '../../../services/admin/auditLog.service';
import type { AuditLog } from '../../../types/models';
import type { ActivityLogStats } from '../../../types/api';
import type { BadgeVariant } from '../../../components/ui/Badge/Badge';
import { StatCard } from '../../../components/ui/Card';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import { Pagination } from '../../../components/ui/Table';
import EmptyState from '../../../components/ui/EmptyState';
import PageHeader from '../../../components/ui/PageHeader';
import useToast from '../../../hooks/useToast';
import { formatDate } from '../../../utils/formatters';

type EventConfig = {
  icon: ElementType;
  iconClass: string;
  label: string;
  badge: BadgeVariant;
  borderColor: string;
};

const EVENT_CONFIG: Record<string, EventConfig> = {
  LOGIN_SUCCESS: {
    icon: CheckCircle,
    iconClass: 'text-green-600',
    label: 'Login',
    badge: 'success',
    borderColor: 'border-l-green-400',
  },
  LOGIN_FAILED: {
    icon: XCircle,
    iconClass: 'text-red-600',
    label: 'Login Failed',
    badge: 'danger',
    borderColor: 'border-l-red-400',
  },
  LOGOUT: {
    icon: LogOut,
    iconClass: 'text-gray-500 dark:text-slate-400',
    label: 'Logout',
    badge: 'default',
    borderColor: 'border-l-gray-300 dark:border-l-slate-600',
  },
  TOKEN_REFRESH: {
    icon: RefreshCw,
    iconClass: 'text-blue-600',
    label: 'Session Refreshed',
    badge: 'info',
    borderColor: 'border-l-blue-400',
  },
};

const getBrowserInfo = (ua: string) => {
  if (!ua) return 'Unknown';
  if (ua.includes('Chrome'))  return 'Chrome';
  if (ua.includes('Firefox')) return 'Firefox';
  if (ua.includes('Safari') && !ua.includes('Chrome')) return 'Safari';
  if (ua.includes('Edge'))    return 'Edge';
  return 'Browser';
};

const getDeviceInfo = (ua: string) => {
  if (!ua) return 'Unknown';
  if (ua.includes('Mobile')) return 'Mobile';
  if (ua.includes('Tablet')) return 'Tablet';
  return 'Desktop';
};

export default function ActivityLogs() {
  const [logs, setLogs]           = useState<AuditLog[]>([]);
  const [stats, setStats]         = useState<ActivityLogStats | null>(null);
  const [loading, setLoading]     = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages]   = useState(1);
  const [filter, setFilter]       = useState('all');
  const toast = useToast();
  const itemsPerPage = 20;

  useEffect(() => { fetchData(); }, [currentPage, filter]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [logsRes, statsRes] = await Promise.all([
        AuditLogService.getLogs({
          page: String(currentPage),
          limit: String(itemsPerPage),
          success: filter === 'all' ? undefined : String(filter === 'success')
        }),
        AuditLogService.getStats(30)
      ]);
      setLogs(logsRes.data);
      setTotalPages(logsRes.pagination.totalPages);
      setStats(statsRes.data);
    } catch (error: unknown) {
      console.error('Error fetching activity logs:', error);
      toast.error('Failed to load activity logs');
    } finally {
      setLoading(false);
    }
  };

  const FILTERS = [
    { key: 'all',     label: 'All Activity' },
    { key: 'success', label: 'Successful'   },
    { key: 'failed',  label: 'Failed'       },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <PageHeader
        title="Account Activity"
        subtitle="Login history and security events — last 30 days"
        color="sky"
        icon={<Shield size={20} />}
      />

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <StatCard
            label="Total Logins"
            value={stats.totalLogins}
            subLabel={stats.period}
            color="blue"
            icon={<CheckCircle className="w-4 h-4" />}
          />
          <StatCard
            label="Failed Attempts"
            value={stats.failedLogins}
            subLabel={stats.period}
            color="red"
            icon={<XCircle className="w-4 h-4" />}
          />
          <StatCard
            label="Success Rate"
            value={`${stats.successRate}%`}
            subLabel={stats.period}
            color="green"
            icon={<Shield className="w-4 h-4" />}
          />
        </div>
      )}

      {/* Filter tabs */}
      <div className="flex items-center gap-3 flex-wrap">
        {FILTERS.map(f => (
          <Button
            key={f.key}
            size="sm"
            variant={filter === f.key ? 'primary' : 'outline'}
            onClick={() => { setFilter(f.key); setCurrentPage(1); }}
          >
            {f.label}
          </Button>
        ))}
      </div>

      {/* Activity feed */}
      <div className="bg-white dark:bg-slate-800 rounded-lg border border-gray-200 dark:border-slate-700 overflow-hidden">
        {loading ? (
          <div className="divide-y divide-gray-100 dark:divide-slate-700">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="flex items-center gap-3 px-5 py-3 animate-pulse">
                <div className="w-5 h-5 bg-gray-200 dark:bg-slate-600 rounded-full shrink-0" />
                <div className="flex-1 space-y-1.5">
                  <div className="h-3 bg-gray-200 dark:bg-slate-600 rounded w-1/4" />
                  <div className="h-2.5 bg-gray-100 dark:bg-slate-700 rounded w-1/3" />
                </div>
                <div className="h-2.5 bg-gray-100 dark:bg-slate-700 rounded w-16" />
              </div>
            ))}
          </div>
        ) : logs.length === 0 ? (
          <EmptyState
            icon={<Shield className="w-16 h-16 text-gray-400 dark:text-slate-500" />}
            title="No activity found"
            description="Security events will appear here."
          />
        ) : (
          <div className="divide-y divide-gray-100 dark:divide-slate-700">
            {logs.map((log) => {
              const cfg: EventConfig = EVENT_CONFIG[log.eventType] ?? {
                icon: Shield,
                iconClass: 'text-gray-500 dark:text-slate-400',
                label: log.eventType.replace(/_/g, ' '),
                badge: 'default',
                borderColor: 'border-l-gray-300 dark:border-l-slate-600',
              };
              const Icon = cfg.icon;
              return (
                <div key={log.id} className={`flex items-start gap-3 pl-3 pr-5 py-3 border-l-[3px] ${cfg.borderColor} hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors`}>
                  <Icon size={16} className={`shrink-0 mt-0.5 ${cfg.iconClass}`} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-medium text-gray-900 dark:text-slate-100">{cfg.label}</span>
                      <Badge variant={cfg.badge} size="sm">
                        {log.success ? 'Success' : 'Failed'}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-3 mt-0.5 text-xs text-gray-500 dark:text-slate-400">
                      <span className="flex items-center gap-1">
                        <Monitor size={11} />
                        {getBrowserInfo(log.userAgent ?? '')} · {getDeviceInfo(log.userAgent ?? '')}
                      </span>
                      <span className="flex items-center gap-1">
                        <MapPin size={11} />
                        {log.ipAddress}
                      </span>
                    </div>
                    {!log.success && log.errorMessage && (
                      <p className="mt-1 text-xs text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-800/40 rounded px-2 py-1">
                        {log.errorMessage}
                      </p>
                    )}
                  </div>
                  <span className="flex items-center gap-1 text-xs text-gray-400 dark:text-slate-500 shrink-0 mt-0.5">
                    <Clock size={11} />
                    {formatDate(log.createdAt)}
                  </span>
                </div>
              );
            })}
          </div>
        )}

        {totalPages > 1 && (
          <div className="border-t border-gray-200 dark:border-slate-700">
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              totalItems={currentPage === totalPages ? (totalPages - 1) * itemsPerPage + logs.length : totalPages * itemsPerPage}
              itemsPerPage={itemsPerPage}
              onPageChange={(p) => { setCurrentPage(p); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
