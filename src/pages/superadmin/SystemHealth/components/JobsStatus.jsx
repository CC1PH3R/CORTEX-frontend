const JobsStatus = ({ data }) => {
  if (!data) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Background Jobs</h2>
        <p className="text-gray-500">No jobs data available</p>
      </div>
    );
  }

  const getStatusBadge = (status) => {
    if (status === 'operational') return 'bg-green-100 text-green-800';
    if (status === 'idle') return 'bg-gray-100 text-gray-800';
    if (status === 'warning') return 'bg-yellow-100 text-yellow-800';
    return 'bg-red-100 text-red-800';
  };

  const getActivityBadge = (activity) => {
    if (activity === 'active' || activity === 'running') return 'bg-green-100 text-green-800';
    if (activity === 'idle') return 'bg-gray-100 text-gray-800';
    return 'bg-yellow-100 text-yellow-800';
  };

  // Convert the jobs object to an array for easier rendering
  const jobsArray = [];
  
  if (data.paymentReconciliation) {
    jobsArray.push({
      name: 'Payment Reconciliation',
      activity: data.paymentReconciliation.lastActivity,
      processedCount: data.paymentReconciliation.processedLast5Min,
      timeWindow: 'Last 5 Minutes'
    });
  }

  if (data.subscriptionExpiry) {
    jobsArray.push({
      name: 'Subscription Expiry',
      activity: data.subscriptionExpiry.lastActivity,
      processedCount: data.subscriptionExpiry.processedLastHour,
      timeWindow: 'Last Hour'
    });
  }

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold text-gray-900">Background Jobs</h2>
        <span className={`px-3 py-1 text-sm font-medium rounded-full ${getStatusBadge(data.status)}`}>
          {data.status || 'Unknown'}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {jobsArray.map((job, index) => (
          <div key={index} className="border border-gray-200 rounded-lg p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-medium text-gray-900">{job.name}</h3>
              <span className={`px-2 py-1 text-xs font-medium rounded ${getActivityBadge(job.activity)}`}>
                {job.activity}
              </span>
            </div>
            
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Processed:</span>
                <span className="font-medium text-gray-900">{job.processedCount}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Time Window:</span>
                <span className="font-medium text-gray-900">{job.timeWindow}</span>
              </div>
            </div>

            {/* Activity indicator */}
            <div className="mt-3 pt-3 border-t border-gray-100">
              <div className="flex items-center gap-2">
                {job.activity === 'idle' ? (
                  <>
                    <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
                    <span className="text-xs text-gray-500">No recent activity</span>
                  </>
                ) : (
                  <>
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                    <span className="text-xs text-green-600">Active</span>
                  </>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* No jobs message */}
      {jobsArray.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          No background jobs configured
        </div>
      )}
    </div>
  );
};

export default JobsStatus;