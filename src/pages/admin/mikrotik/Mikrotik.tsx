import { Wifi, WifiOff, Router, Activity, Clock, Server, ExternalLink } from 'lucide-react';
import MikroTikService from '@/services/admin/mikrotik.service';
import StatusCard from './components/StatusCard';
import IntegrityPanel from './components/IntegrityPanel';
import useToast from '@/hooks/useToast';
import PageHeader from '@/components/ui/PageHeader';
import { formatDate } from '@/utils';
import {
  useInvalidateMikrotik,
  useMikrotikHealthQuery,
} from '@/hooks/queries/useMikrotik';
import type { RouterHealth } from '@/pages/admin/mikrotik/types';
import { useState } from 'react';

const DISCONNECTED: RouterHealth = {
  cpuLoad: 'N/A',
  freeMemory: 'N/A',
  totalMemory: 'N/A',
  uptime: 'N/A',
  boardName: 'N/A',
  version: 'N/A',
  status: 'Disconnected',
  lastUpdate: null,
};

const MikroTikPage = () => {
  const toast = useToast();
  const healthQuery = useMikrotikHealthQuery();
  const { invalidateHealth } = useInvalidateMikrotik();
  const [testing, setTesting] = useState(false);
  const [opening, setOpening] = useState(false);

  const health = healthQuery.data ?? DISCONNECTED;
  const isConnected = health.status === 'Connected';
  const lastError = healthQuery.isError
    ? (healthQuery.error as Error)?.message || 'Connection failed'
    : null;
  const isBusy = testing || opening || healthQuery.isFetching;

  const openRouter = async () => {
    const popup = window.open('about:blank', '_blank');
    if (!popup) {
      toast.error('Allow pop-ups to open the router');
      return;
    }
    // Keep the handle. noopener would make window.open return null.
    popup.opener = null;
    setOpening(true);
    try {
      const response = await MikroTikService.openRouterUi();
      if (popup.closed) return;
      if (!response.url) {
        popup.close();
        toast.error('Could not open the router');
        return;
      }
      popup.location.href = response.url;
    } catch (error) {
      if (popup.closed) return;
      popup.close();
      toast.error((error as Error)?.message || 'Could not open the router');
    } finally {
      setOpening(false);
    }
  };

  const testConnection = async () => {
    setTesting(true);
    try {
      const response = await MikroTikService.testConnection();
      if (response.success) {
        toast.success('Connection test successful');
        invalidateHealth();
      } else {
        toast.error(response.message || 'Connection test failed');
      }
    } catch (error) {
      toast.error((error as Error)?.message || 'Connection test failed');
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="space-y-6">
        <div>
          <PageHeader
            title="MikroTik Router Control Panel"
            subtitle={isConnected ? 'Router Online — Active connection established' : 'Router Offline — Check connection'}
            color={isConnected ? 'emerald' : 'red'}
            icon={<Router size={20} />}
            actions={
              <div className="flex gap-3">
                <button
                  onClick={openRouter}
                  disabled={opening}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-white shadow-md hover:shadow-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed font-semibold text-sm bg-gradient-to-r from-sky-600 to-sky-700 hover:from-sky-700 hover:to-sky-800"
                >
                  <ExternalLink size={16} />
                  {opening ? 'Opening' : 'Open router'}
                </button>
                <button
                  onClick={testConnection}
                  disabled={isBusy}
                  className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-white shadow-md hover:shadow-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed font-semibold text-sm ${
                    isConnected
                      ? 'bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800'
                      : 'bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800'
                  }`}
                >
                  {isConnected ? <Wifi size={16} /> : <WifiOff size={16} />}
                  Test
                </button>
              </div>
            }
          />
          <div className="mt-3 flex items-center gap-4 flex-wrap">
            <div className="flex items-center gap-2">
              <span className={`h-2.5 w-2.5 rounded-full shrink-0 ${
                isConnected ? 'bg-green-500 animate-pulse' : 'bg-red-500'
              }`} />
              <span className={`text-sm font-semibold ${
                isConnected ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
              }`}>
                {isConnected ? 'Router Online' : 'Router Offline'}
              </span>
            </div>
            {health.lastUpdate && (
              <span className="text-xs text-gray-500 dark:text-slate-400">
                Last updated: {formatDate(health.lastUpdate, 'full')}
              </span>
            )}
            {lastError && (
              <div className="inline-flex items-center gap-2 text-xs text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 px-3 py-1 rounded-full">
                <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
                {lastError}
              </div>
            )}
          </div>
        </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          <StatusCard
            title="System Health"
            color="green"
            icon={<Activity size={24} />}
            items={[
              { label: 'Status', value: health.status },
              { label: 'CPU Load', value: health.cpuLoad !== 'N/A' ? `${health.cpuLoad}%` : 'N/A' },
              { label: 'Free Memory', value: health.freeMemory !== 'N/A' ? `${health.freeMemory}` : 'N/A' },
              { label: 'Total Memory', value: health.totalMemory !== 'N/A' ? `${health.totalMemory}` : 'N/A' }
            ]}
          />

          <StatusCard
            title="System Information"
            color="blue"
            icon={<Server size={24} />}
            items={[
              { label: 'Board Name', value: health.boardName },
              { label: 'Version', value: health.version },
              { label: 'Uptime', value: health.uptime },
              { label: 'Host', value: import.meta.env.VITE_REACT_APP_MIKROTIK_HOST || 'Not configured' }
            ]}
          />

          <StatusCard
            title="Connection Details"
            color="purple"
            icon={<Clock size={24} />}
            items={[
              { label: 'Last Check', value: health.lastUpdate ? formatDate(health.lastUpdate, 'time') : 'Never' },
              { label: 'Health Poll', value: '60 seconds' },
              { label: 'Timeout', value: '5 seconds' },
              { label: 'Port', value: import.meta.env.VITE_REACT_APP_MIKROTIK_PORT || '8728' }
            ]}
          />
        </div>

      <IntegrityPanel />
    </div>
  );
};

export default MikroTikPage;
