import { Calendar } from 'lucide-react';
import type { Client } from '../../../../types/models';
import { Badge } from '../../../../components/ui/Badge';
import EmptyState from '../../../../components/ui/EmptyState';

const SubscriptionsTab = ({ client }: { client: Pick<Client, 'subscription' | 'package'> }) => {
  // Get package name from subscription or fallback to client's current package
  const getPackageName = (subscription: { package?: { profileName?: string; displayName?: string | null } | null }) => {
    // First try to get from subscription's package object
    if (subscription.package?.profileName) {
      return subscription.package.profileName;
    }
    if (subscription.package?.displayName) {
      return subscription.package.displayName;
    }
    
    // Fallback to client's current package if subscription doesn't have package info
    if (client.package?.profileName) {
      return client.package.profileName;
    }
    if (client.package?.displayName) {
      return client.package.displayName;
    }
    
    return 'Unknown Package';
  };

  const getPackageDetails = (subscription: { package?: Client['package'] | null }) => {
    // Try to get package details from subscription first
    const pkg = subscription.package || client.package;
    
    if (!pkg) return null;
    
    return {
      speed: pkg.speed,
      price: pkg.price
    };
  };

  return (
    <div className="space-y-4">
      {client.subscription && client.subscription.length > 0 ? (
        <>
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-slate-100">Subscription History</h3>
            <span className="text-sm text-gray-600 dark:text-slate-400">
              {client.subscription.length} subscription{client.subscription.length !== 1 ? 's' : ''}
            </span>
          </div>
          <div className="space-y-3">
            {client.subscription
              .sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime())
              .map((sub, index) => {
                const isActive = sub.status === 'ACTIVE';
                const isExpired = new Date(sub.endDate) < new Date();
                const daysRemaining = Math.ceil((new Date(sub.endDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
                const packageDetails = getPackageDetails(sub);

                return (
                  <div 
                    key={sub.id || index} 
                    className={`p-4 rounded-lg border-2 transition-all ${
                      isActive 
                        ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800' 
                        : 'bg-gray-50 dark:bg-slate-900/50 border-gray-200 dark:border-slate-700'
                    }`}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <Calendar size={18} className={isActive ? 'text-green-600' : 'text-gray-600 dark:text-slate-400'} />
                        <h4 className="font-semibold text-gray-900 dark:text-slate-100">
                          {getPackageName(sub)}
                        </h4>
                      </div>
                      {isActive && (
                        <Badge variant="success" size="sm">Active</Badge>
                      )}
                      {!isActive && isExpired && (
                        <Badge variant="default" size="sm">Expired</Badge>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div>
                        <span className="text-gray-600 dark:text-slate-400">Start Date:</span>
                        <span className="ml-2 font-medium text-gray-900 dark:text-slate-100">
                          {new Date(sub.startDate).toLocaleDateString()}
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-600 dark:text-slate-400">End Date:</span>
                        <span className="ml-2 font-medium text-gray-900 dark:text-slate-100">
                          {new Date(sub.endDate).toLocaleDateString()}
                        </span>
                      </div>
                      {sub.package?.price && (
                        <div>
                          <span className="text-gray-600 dark:text-slate-400">Price:</span>
                          <span className="ml-2 font-medium text-gray-900 dark:text-slate-100">
                            KES {sub.package.price.toFixed(2)}/month
                          </span>
                        </div>
                      )}
                      {isActive && (
                        <div>
                          <span className="text-gray-600 dark:text-slate-400">Days Remaining:</span>
                          <span className={`ml-2 font-medium ${
                            daysRemaining <= 3 ? 'text-red-600' : 
                            daysRemaining <= 7 ? 'text-amber-600' : 
                            'text-green-600'
                          }`}>
                            {daysRemaining > 0 ? daysRemaining : 0} days
                          </span>
                        </div>
                      )}
                    </div>

                    {packageDetails && (
                      <div className="mt-3 pt-3 border-t border-gray-200 dark:border-slate-700">
                        <div className="flex items-center gap-4 text-xs text-gray-600 dark:text-slate-400">
                          {packageDetails.speed && (
                            <>
                              <span>Speed: {packageDetails.speed}Mbps</span>
                              <span>•</span>
                            </>
                          )}
                          {packageDetails.price && (
                            <span>Price: KES {packageDetails.price}/month</span>
                          )}
                        </div>
                      </div>
                    )}

                  </div>
                );
              })}
          </div>
        </>
      ) : (
        <EmptyState
          title="No Subscriptions"
          description="This client has no subscription history"
          icon={<Calendar className="w-16 h-16 text-gray-400 dark:text-slate-500" />}
        />
      )}
    </div>
  );
};

export default SubscriptionsTab;
