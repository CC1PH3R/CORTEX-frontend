import { getGraceRemainingDays } from '@/utils/statusHelpers';

interface GraceStatusBadgeProps {
  graceUntil?: string | null;
}

export default function GraceStatusBadge({ graceUntil }: GraceStatusBadgeProps) {
  const remainingDays = getGraceRemainingDays(graceUntil);

  if (remainingDays === null) {
    return (
      <span className="text-xs text-gray-400 dark:text-slate-500">
        —
      </span>
    );
  }

  return (
    <div className="flex items-center gap-1.5">
      <div className="w-2 h-2 bg-amber-500 rounded-full animate-pulse" />
      <span className="text-xs font-medium text-amber-700 dark:text-amber-400">
        Grace: {remainingDays}d left
      </span>
    </div>
  );
}
