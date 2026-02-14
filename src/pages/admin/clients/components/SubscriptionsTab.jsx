import { Calendar } from 'lucide-react';

const SubscriptionsTab = ({ client }) => {
  // Get package name from subscription or fallback to client's current package
  const getPackageName = (subscription) => {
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

  const getPackageDetails = (subscription) => {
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
            <h3 className="text-lg font-semibold text-gray-900">Subscription History</h3>
            <span className="text-sm text-gray-600">
              {client.subscription.length} subscription{client.subscription.length !== 1 ? 's' : ''}
            </span>
          </div>
          <div className="space-y-3">
            {client.subscription
              .sort((a, b) => new Date(b.startDate) - new Date(a.startDate))
              .map((sub, index) => {
                const isActive = sub.status === 'ACTIVE';
                const isExpired = new Date(sub.endDate) < new Date();
                const daysRemaining = Math.ceil((new Date(sub.endDate) - new Date()) / (1000 * 60 * 60 * 24));
                const packageDetails = getPackageDetails(sub);

                return (
                  <div 
                    key={sub.id || index} 
                    className={`p-4 rounded-lg border-2 transition-all ${
                      isActive 
                        ? 'bg-green-50 border-green-200' 
                        : 'bg-gray-50 border-gray-200'
                    }`}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <Calendar size={18} className={isActive ? 'text-green-600' : 'text-gray-600'} />
                        <h4 className="font-semibold text-gray-900">
                          {getPackageName(sub)}
                        </h4>
                      </div>
                      {isActive && (
                        <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                          Active
                        </span>
                      )}
                      {!isActive && isExpired && (
                        <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold rounded-full bg-gray-100 text-gray-600">
                          Expired
                        </span>
                      )}
                      {!isActive && !isExpired && sub.status === 'CANCELLED' && (
                        <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800">
                          Cancelled
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div>
                        <span className="text-gray-600">Start Date:</span>
                        <span className="ml-2 font-medium text-gray-900">
                          {new Date(sub.startDate).toLocaleDateString()}
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-600">End Date:</span>
                        <span className="ml-2 font-medium text-gray-900">
                          {new Date(sub.endDate).toLocaleDateString()}
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-600">Amount:</span>
                        <span className="ml-2 font-medium text-gray-900">
                          KES {parseFloat(sub.amount || 0).toFixed(2)}
                        </span>
                      </div>
                      {isActive && (
                        <div>
                          <span className="text-gray-600">Days Remaining:</span>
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
                      <div className="mt-3 pt-3 border-t border-gray-200">
                        <div className="flex items-center gap-4 text-xs text-gray-600">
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

                    {sub.payment && (
                      <div className="mt-3 pt-3 border-t border-gray-200">
                        <div className="text-xs text-gray-600">
                          <span className="font-medium">Payment Method:</span>
                          <span className="ml-2">{sub.payment.method || 'N/A'}</span>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
          </div>
        </>
      ) : (
        <div className="flex flex-col items-center justify-center py-12">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
            <Calendar className="w-8 h-8 text-gray-400" />
          </div>
          <p className="text-sm font-medium text-gray-900 mb-1">No Subscriptions</p>
          <p className="text-xs text-gray-600">This client has no subscription history</p>
        </div>
      )}
    </div>
  );
};

export default SubscriptionsTab;
