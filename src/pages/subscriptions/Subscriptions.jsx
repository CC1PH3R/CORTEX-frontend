import { useState, useEffect } from 'react';
import { Plus } from 'lucide-react';
import SubscriptionService from '../../services/subscription.service';
import SubscriptionForm from './components/SubscriptionForm';
import SubscriptionTable from './components/SubscriptionTable';
import toast from 'react-hot-toast';

export default function Subscriptions() {
  const [subscriptions, setSubscriptions] = useState([]);
  const [clients, setClients] = useState([]);
  const [packages, setPackages] = useState([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedSub, setSelectedSub] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      console.log("Fetching data...");
      
      const subsRes = await SubscriptionService.getAll();
      console.log("Subscriptions response:", subsRes);
      
      const clientsRes = await SubscriptionService.getClients();
      console.log("Clients response:", clientsRes);
      
      const packagesRes = await SubscriptionService.getPackages();
      console.log("Packages response:", packagesRes);
      
      // Process subscriptions data to ensure it has the right structure
      let processedSubs = [];
      if (subsRes && subsRes.data) {
        processedSubs = Array.isArray(subsRes.data) ? subsRes.data : [subsRes.data];
      }
      
      console.log("Processed subscriptions:", processedSubs);
      setSubscriptions(processedSubs);
      
      // Process clients and packages
      setClients(Array.isArray(clientsRes?.data) ? clientsRes.data : []);
      setPackages(Array.isArray(packagesRes?.data) ? packagesRes.data : []);
      
    } catch (error) {
      console.error('Error fetching data:', error);
      setError('Failed to load data. Please check console for details.');
      toast.error('Failed to load subscriptions');
    } finally {
      setLoading(false);
    }
  };

  const handleRenew = async (id) => {
    try {
      console.log("Renewing subscription:", id);
      await SubscriptionService.renew(id);
      toast.success('Subscription renewed successfully');
      fetchData();
    } catch (error) {
      console.error('Renew failed:', error);
      toast.error('Failed to renew subscription');
    }
  };

  const handleCancel = async (id) => {
    if (window.confirm('Cancel this subscription?')) {
      try {
        console.log("Cancelling subscription:", id);
        await SubscriptionService.cancel(id);
        toast.success('Subscription cancelled');
        fetchData();
      } catch (error) {
        console.error('Cancel failed:', error);
        toast.error('Failed to cancel subscription');
      }
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Subscriptions</h1>
          <p className="text-gray-600 mt-1">Manage client subscriptions and packages</p>
        </div>
        <button
          onClick={() => {
            setSelectedSub(null);
            setOpenDialog(true);
          }}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus size={20} />
          New Subscription
        </button>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg">
          {error}
        </div>
      )}
      
      {loading ? (
        <div className="flex items-center justify-center p-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="ml-2 text-gray-600">Loading subscriptions...</span>
        </div>
      ) : (
        <SubscriptionTable
          subscriptions={subscriptions}
          onEdit={(sub) => {
            console.log("Editing subscription:", sub);
            setSelectedSub(sub);
            setOpenDialog(true);
          }}
          onRenew={handleRenew}
          onCancel={handleCancel}
        />
      )}

      {/* Modal overlay */}
      {openDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
            <SubscriptionForm
              clients={clients}
              packages={packages}
              subscription={selectedSub}
              onClose={() => setOpenDialog(false)}
              onSuccess={() => {
                fetchData();
                setOpenDialog(false);
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}