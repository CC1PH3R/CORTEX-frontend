import { Lock } from 'lucide-react';
import { TIER_LABELS, type TierName } from '../utils/tierConfig';

interface UpgradeBannerProps {
  currentTier: TierName;
  requiredTier: TierName;
}

const UpgradeBanner = ({ currentTier, requiredTier }: UpgradeBannerProps) => (
  <div className="flex flex-col items-center justify-center gap-4 rounded-lg border border-dashed border-gray-300 dark:border-slate-600 bg-gray-50 dark:bg-slate-800/50 p-10 text-center">
    <div className="flex items-center justify-center w-12 h-12 rounded-full bg-amber-100 dark:bg-amber-900/30">
      <Lock className="text-amber-600 dark:text-amber-400" size={22} />
    </div>
    <div>
      <p className="font-semibold text-gray-800 dark:text-slate-200">
        {TIER_LABELS[requiredTier]} plan required
      </p>
      <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">
        You are on the <span className="font-medium">{TIER_LABELS[currentTier]}</span> plan. Upgrade
        to <span className="font-medium">{TIER_LABELS[requiredTier]}</span> to unlock this feature.
      </p>
    </div>
    <a
      href="mailto:support@cortexautobill.com?subject=Plan%20Upgrade%20Request"
      className="inline-flex items-center gap-2 rounded-md bg-amber-500 px-4 py-2 text-sm font-medium text-white hover:bg-amber-600 transition-colors"
    >
      Contact us to upgrade
    </a>
  </div>
);

export default UpgradeBanner;
