import { useState, useEffect, useCallback } from 'react';
import { RefreshCw, Wifi, WifiOff, Router, Activity, Clock, Server } from 'lucide-react';
import MikroTikService from '../../../services/admin/mikrotik.service';
import StatusCard from './components/StatusCard';
import IntegrityPanel, { type IntegrityReport } from './components/IntegrityPanel';
import useToast from '../../../hooks/useToast';
import PageHeader from '../../../components/ui/PageHeader';
import { Button } from '../../../components/ui/Button';

type RouterHealth = {
  cpuLoad: string;
  freeMemory: string;
  totalMemory: string;
  uptime: string;
  boardName: string;
  version: string;
  status: string;
  lastUpdate: string | null;
};

const MikroTikPage = () => {
  const toast = useToast();
  const [health, setHealth] = useState<RouterHealth>({
    cpuLoad: 'N/A',
    freeMemory: 'N/A',
    totalMemory: 'N/A',
    uptime: 'N/A',
    boardName: 'N/A',
    version: 'N/A',
    status: 'Disconnected',
    lastUpdate: null
  });
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [lastError, setLastError] = useState<string | null>(null);
  const [lastIntegrity, setLastIntegrity] = useState<IntegrityReport | null>(null);

  const checkConnection = useCallback(async (showToast = false) => {
    setIsLoading(true);
    setLastError(null);

    try {
      const response = await MikroTikService.getHealth();
      
      if (response.success) {
        setHealth((response.data as RouterHealth) || {
          cpuLoad: 'N/A',
          freeMemory: 'N/A',
          totalMemory: 'N/A',
          uptime: 'N/A',
          boardName: 'N/A',
          version: 'N/A',
          status: 'Disconnected',
          lastUpdate: null
        });
        const connected = (response.data as RouterHealth).status === 'Connected';
        setIsConnected(connected);
        
        if (showToast) {
          toast.success(connected ? 'Router connected' : 'Router status updated');
        }
      } else {
        throw new Error(response.message || 'Failed to get router status');
      }
    } catch (error) {
      const errorMsg = (error as Error)?.message || 'Connection failed';
      setLastError(errorMsg);
      setIsConnected(false);
      
      // Update health with error state
      setHealth(prev => ({
        ...prev,
        status: 'Disconnected',
        lastUpdate: new Date().toISOString()
      }));

      if (showToast) {
        toast.error(errorMsg);
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  const testConnection = async () => {
    setIsLoading(true);
    try {
      const response = await MikroTikService.testConnection();
      if (response.success) {
        toast.success('Connection test successful');
        await checkConnection(false);
      } else {
        toast.error(response.message || 'Connection test failed');
      }
    } catch (error) {
      toast.error((error as Error)?.message || 'Connection test failed');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    let isMounted = true;

    // Initial connection check
    checkConnection(false);

    // Load last integrity result from cache (no router API call)
    MikroTikService.getLastIntegrity()
      .then(res => {
        if (!isMounted) return;
        if (res?.success && res.data) setLastIntegrity(res.data as IntegrityReport);
      })
      .catch(() => {}); // non-fatal — panel shows empty state

    // Set up polling interval
    const interval = setInterval(() => {
      checkConnection(false);
    }, 30000); // Check every 30 seconds

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [checkConnection]);

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="MikroTik"
        subtitle="Monitor router health, connection status, and billing integrity"
        color={isConnected ? 'emerald' : 'red'}
        icon={<Router size={20} />}
        actions={
          <div className="flex gap-2">
            <Button onClick={() => checkConnection(true)} disabled={isLoading}>
              <RefreshCw size={18} className={isLoading ? 'animate-spin' : ''} />
              Refresh
            </Button>
            <Button
              variant={isConnected ? 'success' : 'primary'}
              onClick={testConnection}
              disabled={isLoading}
            >
              {isConnected ? <Wifi size={18} /> : <WifiOff size={18} />}
              Test
            </Button>
          </div>
        }
      />

      {/* Stats Cards */}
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
              { label: 'Last Check', value: health.lastUpdate ? new Date(health.lastUpdate).toLocaleTimeString() : 'Never' },
              { label: 'Auto Refresh', value: '30 seconds' },
              { label: 'Timeout', value: '5 seconds' },
              { label: 'Port', value: import.meta.env.VITE_REACT_APP_MIKROTIK_PORT || '8728' }
            ]}
          />
        </div>

      <IntegrityPanel initialData={lastIntegrity} />
    </div>
  );
};

export default MikroTikPage;
