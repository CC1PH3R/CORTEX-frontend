import PropTypes from 'prop-types';

export default function ClientMetrics({ clients }) {
  const activeSubscriptions = clients.filter(
    c => c.subscription?.some(s => s.status === 'ACTIVE')
  ).length;

  const gracePeriod = clients.filter(
    c => c.graceUntil && new Date(c.graceUntil) > new Date() &&
      !c.subscription?.some(s => s.status === 'ACTIVE')
  ).length;

  const inactive = clients.filter(c => c.routerStatus === 'DISABLED').length;

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
      {/* Total Clients */}
      <div className="bg-gradient-to-br from-blue-50 to-blue-100 px-3 py-2 rounded-lg border border-blue-200 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-gray-600">Total Clients</p>
            <p className="text-lg font-bold text-gray-900">{clients.length}</p>
          </div>
          <div className="p-2 bg-blue-200 rounded-full">
            <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
          </div>
        </div>
      </div>

      {/* Active Subscription Clients */}
      <div className="bg-gradient-to-br from-green-50 to-green-100 px-3 py-2 rounded-lg border border-green-200 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-green-700">Subscribed Clients</p>
            <p className="text-lg font-bold text-green-900">{activeSubscriptions}</p>
          </div>
          <div className="p-2 bg-green-200 rounded-full">
            <svg className="w-4 h-4 text-green-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
        </div>
      </div>

      {/* Active Grace Period */}
      <div className="bg-gradient-to-br from-amber-50 to-amber-100 px-3 py-2 rounded-lg border border-amber-200 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-amber-700">Graced Clients</p>
            <p className="text-lg font-bold text-amber-900">{gracePeriod}</p>
          </div>
          <div className="p-2 bg-amber-200 rounded-full">
            <svg className="w-4 h-4 text-amber-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
        </div>
      </div>

      {/* Inactive Clients */}
      <div className="bg-gradient-to-br from-gray-50 to-gray-100 px-3 py-2 rounded-lg border border-gray-200 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-gray-600">Inactive Clients</p>
            <p className="text-lg font-bold text-gray-900">{inactive}</p>
          </div>
          <div className="p-2 bg-gray-100 rounded-full">
            <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}

ClientMetrics.propTypes = {
  clients: PropTypes.array.isRequired
};
