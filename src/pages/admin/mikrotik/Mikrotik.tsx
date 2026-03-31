import { useState, useEffect, useCallback } from 'react';
import { RefreshCw, Wifi, WifiOff, Router, Activity, Clock, Server } from 'lucide-react';
import MikroTikService from '../../../services/admin/mikrotik.service';
import StatusCard from './components/StatusCard';
import IntegrityPanel, { type IntegrityReport } from './components/IntegrityPanel';
import useToast from '../../../hooks/useToast';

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
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-slate-900 dark:to-slate-900">
      <div className="container mx-auto px-4 py-8">
        {/* Header Section */}
        <div className="mb-8">
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg p-6 border-t-4 border-blue-600">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div className="flex items-center gap-4">
                <div className={`p-4 rounded-xl ${isConnected ? 'bg-green-100 dark:bg-green-900/30' : 'bg-red-100 dark:bg-red-900/30'}`}>
                  {isConnected ? (
                    <Router className="text-green-600" size={32} />
                  ) : (
                    <Router className="text-red-600" size={32} />
                  )}
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-gray-800 dark:text-slate-200 mb-1">
                    MikroTik Router Control Panel
                  </h1>
                  <div className="flex items-center gap-4 flex-wrap">
                    <div className="flex items-center gap-2">
                      <div
                        className={`h-3 w-3 rounded-full ${
                          isConnected ? 'bg-green-500 animate-pulse' : 'bg-red-500'
                        }`}
                      ></div>
                      <span className={`text-sm font-semibold ${
                        isConnected ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {isConnected ? 'Router Online' : 'Router Offline'}
                      </span>
                    </div>
                    {health.lastUpdate && (
                      <span className="text-xs text-gray-500 dark:text-slate-400">
                        Last updated: {new Date(health.lastUpdate).toLocaleString()}
                      </span>
                    )}
                  </div>
                  {lastError && (
                    <div className="mt-2 inline-flex items-center gap-2 text-xs text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 px-3 py-1 rounded-full">
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                      </svg>
                      {lastError}
                    </div>
                  )}
                </div>
              </div>
              
              <div className="flex gap-3">
                <button
                  onClick={() => checkConnection(true)}
                  disabled={isLoading}
                  className="flex items-center gap-2 px-5 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl hover:from-blue-700 hover:to-blue-800 disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg transition-all duration-200 transform hover:scale-105 font-semibold"
                >
                  <RefreshCw size={18} className={isLoading ? 'animate-spin' : ''} />
                  Refresh
                </button>
                
                <button
                  onClick={testConnection}
                  disabled={isLoading}
                  className={`flex items-center gap-2 px-5 py-3 rounded-xl text-white shadow-md hover:shadow-lg transition-all duration-200 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed font-semibold ${
                    isConnected 
                      ? 'bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800' 
                      : 'bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800'
                  }`}
                >
                  {isConnected ? <Wifi size={18} /> : <WifiOff size={18} />}
                  Test
                </button>
              </div>
            </div>
          </div>
        </div>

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

        {/* Router Integrity Panel */}
        <div className="mt-8">
          <IntegrityPanel initialData={lastIntegrity} />
        </div>
      </div>
    </div>
  );
};

export default MikroTikPage;
