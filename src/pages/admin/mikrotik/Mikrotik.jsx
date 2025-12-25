import { useState, useEffect, useCallback } from 'react';
import { RefreshCw, Wifi, WifiOff } from 'lucide-react';
import MikroTikService from '../../../services/admin/mikrotik.service';
import StatusCard from './components/StatusCard';
import toast from 'react-hot-toast';

const MikroTikPage = () => {
  const [health, setHealth] = useState({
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
  const [lastError, setLastError] = useState(null);

  const checkConnection = useCallback(async (showToast = false) => {
    setIsLoading(true);
    setLastError(null);

    try {
      const response = await MikroTikService.getHealth();
      
      if (response.success) {
        setHealth(response.data);
        const connected = response.data.status === 'Connected';
        setIsConnected(connected);
        
        if (showToast) {
          toast.success(connected ? 'Router connected' : 'Router status updated');
        }
      } else {
        throw new Error(response.message || 'Failed to get router status');
      }
    } catch (error) {
      const errorMsg = error.message || 'Connection failed';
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
      toast.error(error.message || 'Connection test failed');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    // Initial check
    checkConnection(false);
    
    // Set up polling interval
    const interval = setInterval(() => {
      checkConnection(false);
    }, 30000); // Check every 30 seconds

    return () => clearInterval(interval);
  }, [checkConnection]);

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            MikroTik Router Status
          </h1>
          <div className="mt-2 flex items-center gap-4">
            <div className="flex items-center">
              <div
                className={`mr-2 h-3 w-3 rounded-full ${
                  isConnected ? 'bg-green-500' : 'bg-red-500'
                }`}
              ></div>
              <span className="text-sm text-gray-600">
                {isConnected ? 'Connected' : 'Disconnected'}
              </span>
            </div>
            {lastError && (
              <span className="text-xs text-red-500">
                Error: {lastError}
              </span>
            )}
          </div>
        </div>
        
        <div className="flex gap-2">
          <button
            onClick={() => checkConnection(true)}
            disabled={isLoading}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <RefreshCw size={16} className={isLoading ? 'animate-spin' : ''} />
            Refresh
          </button>
          
          <button
            onClick={testConnection}
            disabled={isLoading}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isConnected ? <Wifi size={16} /> : <WifiOff size={16} />}
            Test Connection
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        <StatusCard
          title="System Health"
          items={[
            { label: 'Status', value: health.status },
            { label: 'CPU Load', value: health.cpuLoad !== 'N/A' ? `${health.cpuLoad}%` : 'N/A' },
            { label: 'Free Memory', value: health.freeMemory !== 'N/A' ? `${health.freeMemory} MB` : 'N/A' },
            { label: 'Total Memory', value: health.totalMemory !== 'N/A' ? `${health.totalMemory} MB` : 'N/A' }
          ]}
        />
        
        <StatusCard
          title="System Info"
          items={[
            { label: 'Board Name', value: health.boardName },
            { label: 'Version', value: health.version },
            { label: 'Uptime', value: health.uptime },
            { label: 'Host', value: import.meta.env.VITE_REACT_APP_MIKROTIK_HOST || 'Not configured' }
          ]}
        />

        <StatusCard
          title="Connection Details"
          items={[
            { label: 'Last Check', value: health.lastUpdate ? new Date(health.lastUpdate).toLocaleTimeString() : 'Never' },
            { label: 'Auto Refresh', value: '30 seconds' },
            { label: 'Timeout', value: '5 seconds' },
            { label: 'Port', value: import.meta.env.VITE_REACT_APP_MIKROTIK_PORT || '8728' }
          ]}
        />
      </div>
    </div>
  );
};

export default MikroTikPage;