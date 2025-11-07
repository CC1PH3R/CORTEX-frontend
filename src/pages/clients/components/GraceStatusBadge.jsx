import { Clock, CheckCircle } from 'lucide-react';

const GraceStatusBadge = ({ client }) => {
  // Check if grace is active
  const hasActiveGrace = client.graceUntil && new Date(client.graceUntil) > new Date();
  
  // Check if grace was granted this month
  const graceGrantedThisMonth = () => {
    if (!client.graceGrantedAt) return false;
    const grantDate = new Date(client.graceGrantedAt);
    const now = new Date();
    return grantDate.getMonth() === now.getMonth() && 
           grantDate.getFullYear() === now.getFullYear();
  };

  // Calculate days remaining
  const getDaysRemaining = () => {
    if (!hasActiveGrace) return 0;
    const now = new Date();
    const expiry = new Date(client.graceUntil);
    const diff = expiry - now;
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  };

  // Active grace period
  if (hasActiveGrace) {
    const daysLeft = getDaysRemaining();
    return (
      <div className="flex items-center gap-1.5">
        <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
        <span className="text-xs font-medium text-green-700">
          Grace: {daysLeft}d left
        </span>
      </div>
    );
  }

  // Grace used this month
  if (graceGrantedThisMonth()) {
    return (
      <div className="flex items-center gap-1.5">
        <CheckCircle size={14} className="text-yellow-600" />
        <span className="text-xs text-yellow-700">
          Used
        </span>
      </div>
    );
  }

  // No grace
  return (
    <span className="text-xs text-gray-400">
      —
    </span>
  );
};

export default GraceStatusBadge;