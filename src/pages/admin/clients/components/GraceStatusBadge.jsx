import { Clock } from 'lucide-react';

const GraceStatusBadge = ({ client }) => {
  // Check if grace is active
  const hasActiveGrace = client.graceUntil && new Date(client.graceUntil) > new Date();

  // Active grace period
  if (hasActiveGrace) {
    return (
      <div className="flex items-center gap-1.5">
        <div className="w-2 h-2 bg-amber-500 rounded-full animate-pulse" />
        <span className="text-xs font-medium text-amber-700">
          Grace: {client.graceDaysGranted}d left
        </span>
      </div>
    );
  }

  // No active graceconst SubscriptionsTab = ({ client }) => {

  return (
    <span className="text-xs text-gray-400">
      —
    </span>
  );
};

export default GraceStatusBadge;