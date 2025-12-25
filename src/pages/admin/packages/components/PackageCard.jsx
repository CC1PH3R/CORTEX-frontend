import { Edit2, Wifi, Calendar, DollarSign, Users, FileText } from 'lucide-react';

export default function PackageCard({ pkg, onEdit }) {
  // Determine if package is active based on active subscriptions
  const isActive = (pkg.subscriptionCount || 0) > 0;
  
  return (
    <div className="bg-white rounded-lg border border-gray-200 hover:shadow-lg transition-all duration-300 overflow-hidden group">
      <div className="p-6 space-y-4">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-gray-900 mb-1">
              {pkg.displayName || pkg.profileName || 'Unnamed Package'}
            </h3>
            <p className="text-sm text-gray-500 font-mono">Router: {pkg.profileName}</p>
          </div>
          <div className={`px-3 py-1 rounded-full text-xs font-medium ${
            isActive 
              ? 'bg-green-100 text-green-700' 
              : 'bg-gray-100 text-gray-600'
          }`}>
            {isActive ? 'Active' : 'Inactive'}
          </div>
        </div>

        {/* Main Stats */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-gray-600">
              <Wifi className="w-4 h-4" />
              <span className="text-xs font-medium">Speed</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">
              {pkg.speed || 0}
              <span className="text-sm font-normal text-gray-500 ml-1">Mbps</span>
            </p>
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-2 text-gray-600">
              <DollarSign className="w-4 h-4" />
              <span className="text-xs font-medium">Price</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">
              {Number(pkg.price).toLocaleString()}
              <span className="text-sm font-normal text-gray-500 ml-1">KSh</span>
            </p>
          </div>
        </div>

        {/* Usage Stats */}
        <div className="grid grid-cols-2 gap-4 pt-2 border-t border-gray-100">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-gray-600">
              <Users className="w-4 h-4" />
              <span className="text-xs font-medium">Clients</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">
              {pkg.clientCount || 0}
            </p>
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-2 text-gray-600">
              <FileText className="w-4 h-4" />
              <span className="text-xs font-medium">Subscriptions</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">
              {pkg.subscriptionCount || 0}
            </p>
          </div>
        </div>

        {/* Duration */}
        <div className="pt-2 border-t border-gray-100">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Calendar className="w-4 h-4" />
            <span className="font-medium">Validity:</span>
            <span>{pkg.duration} days</span>
          </div>
        </div>

        {/* Actions */}
        <div className="pt-2">
          <button
            onClick={() => onEdit(pkg)}
            className="w-full flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-blue-700 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors"
          >
            <Edit2 className="w-4 h-4" />
            Edit
          </button>
        </div>
      </div>
    </div>
  );
}