const GraceStatusBadge = ({ client }: { client: { graceUntil: string | null | undefined } }) => {
  // Check if grace is active
  const hasActiveGrace = !!client.graceUntil && new Date(client.graceUntil!) > new Date();

  // Active grace period
  if (hasActiveGrace) {
    // Calculate remaining days from the expiry timestamp, not the original days granted
    const remainingDays = Math.ceil(
      (new Date(client.graceUntil!).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
    );

    return (
      <div className="flex items-center gap-1.5">
        <div className="w-2 h-2 bg-amber-500 rounded-full animate-pulse" />
        <span className="text-xs font-medium text-amber-700">
          Grace: {remainingDays}d left
        </span>
      </div>
    );
  }

  // No active grace
  return (
    <span className="text-xs text-gray-400 dark:text-slate-500">
      —
    </span>
  );
};

export default GraceStatusBadge;
