import { useState } from 'react';
import { Crown, Check, X, Zap, ArrowRight } from 'lucide-react';
import { Modal, ModalHeader, ModalBody } from '../../../../components/ui/Modal';
import { formatCurrency } from '@/utils';
import { TIER_LABELS, TIER_PRICES, TIER_CONFIG, VALID_TIERS, type TierName } from '../../../../utils/tierConfig';

// Website-aligned Basic features (always available on Basic and above)
const BASIC_FEATURES = [
  'M-Pesa STK Push & C2B',
  'MikroTik PPPoE Auto-Control',
  "Africa's Talking SMS",
  'Credit Balance Management',
  'Grace Period Automation',
  'Stuck Payment Correction',
  'Bulk SMS Campaigns',
  'Audit Logs',
  'Billing & invoicing',
  'Dashboard & reports',
];

// Keeps the upgrade modal tied to backend feature flags
const UPGRADE_FEATURE_LABELS: Record<string, string> = {
  advancedAnalytics: 'Advanced analytics',
  multiRouter: 'Multi-router support',
  apiAccess: 'API access',
  whiteLabelBranding: 'White-label branding',
};

const TIER_ACCENT: Record<TierName, { border: string; badge: string; ring: string }> = {
  basic:      { border: 'border-gray-300 dark:border-slate-600',   badge: 'bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-slate-300',          ring: 'ring-gray-400' },
  pro:        { border: 'border-blue-400 dark:border-blue-500',     badge: 'bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300',          ring: 'ring-blue-500' },
  enterprise: { border: 'border-purple-400 dark:border-purple-500', badge: 'bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300',  ring: 'ring-purple-500' },
};

const UPGRADE_TIERS: TierName[] = ['pro', 'enterprise'];

interface PlanCardProps {
  subscriptionTier?: string;
  loading?: boolean;
}

const PlanCard = ({ subscriptionTier, loading }: PlanCardProps) => {
  const [showUpgrade, setShowUpgrade] = useState(false);
  const [selectedTier, setSelectedTier] = useState<TierName | null>(null);
  const [submitted, setSubmitted] = useState(false);

  if (loading) {
    return (
      <div className="bg-white dark:bg-slate-800 rounded-lg border border-gray-200 dark:border-slate-700 p-6 animate-pulse h-full">
        <div className="h-4 bg-gray-200 dark:bg-slate-600 rounded w-24 mb-4" />
        <div className="h-8 bg-gray-200 dark:bg-slate-600 rounded w-32 mb-2" />
        <div className="h-3 bg-gray-100 dark:bg-slate-700 rounded w-40 mb-6" />
        <div className="space-y-2">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(i => <div key={i} className="h-4 bg-gray-100 dark:bg-slate-700 rounded w-full" />)}
        </div>
      </div>
    );
  }

  const tier: TierName = VALID_TIERS.includes(subscriptionTier as TierName)
    ? (subscriptionTier as TierName)
    : 'basic';

  const limits = TIER_CONFIG[tier];
  const accent = TIER_ACCENT[tier];
  const canUpgrade = tier !== 'enterprise';

  const handleRequestUpgrade = () => {
    if (!selectedTier) return;
    setSubmitted(true);
  };

  const handleCloseModal = () => {
    setShowUpgrade(false);
    setSelectedTier(null);
    setSubmitted(false);
  };

  return (
    <>
      <div className={`bg-white dark:bg-slate-800 rounded-lg border-2 ${accent.border} p-6 flex flex-col h-full`}>
        {/* Header */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Crown size={16} className="text-amber-500" />
            <span className="text-xs font-semibold uppercase tracking-wide text-gray-400 dark:text-slate-500">Your Plan</span>
          </div>
          <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${accent.badge}`}>
            {formatCurrency(TIER_PRICES[tier], 'KSH', 0)}/sub/mo
          </span>
        </div>

        {/* Tier name */}
        <p className="text-2xl font-bold text-gray-900 dark:text-white mb-0.5">{TIER_LABELS[tier]}</p>
        <p className="text-xs text-gray-400 dark:text-slate-500 mb-4">
          Up to {limits.maxAdminAccounts === Infinity ? 'unlimited' : limits.maxAdminAccounts} admin{limits.maxAdminAccounts === 1 ? '' : 's'}
        </p>

        {/* Feature list */}
        <div className="flex-1 space-y-4">
          <div>
            <p className="text-[11px] uppercase tracking-wide font-semibold text-green-600 dark:text-green-400">Basic features</p>
            <ul className="mt-2 grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-2">
              {BASIC_FEATURES.map(label => (
                <li key={label} className="flex items-center gap-2.5 text-sm">
                  <span className="w-4 h-4 rounded-full bg-green-100 dark:bg-green-900/40 flex items-center justify-center flex-shrink-0">
                    <Check size={10} className="text-green-600 dark:text-green-400" />
                  </span>
                  <span className="text-gray-700 dark:text-slate-300">{label}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Upgrade CTA 
        {canUpgrade && (
          <button
            onClick={() => setShowUpgrade(true)}
            className="mt-5 w-full flex items-center justify-center gap-2 rounded-lg bg-blue-600 hover:bg-blue-700 active:scale-[0.98] text-white text-sm font-medium py-2.5 transition-all"
          >
            <Zap size={15} />
            Upgrade Plan
          </button>
        )} */}
      </div>

      {/* Upgrade modal */}
      <Modal isOpen={showUpgrade} onClose={handleCloseModal} size="lg">
        <ModalHeader>
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-slate-100">Upgrade your plan</h2>
            <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">
              Choose the plan that fits your business
            </p>
          </div>
        </ModalHeader>
        <ModalBody>
          {submitted ? (
            <div className="flex flex-col items-center justify-center py-10 gap-3 text-center">
              <div className="w-14 h-14 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                <Check size={28} className="text-green-600 dark:text-green-400" />
              </div>
              <p className="text-lg font-semibold text-gray-900 dark:text-slate-100">Request received!</p>
              <p className="text-sm text-gray-500 dark:text-slate-400 max-w-sm">
                Our team will reach out within 24 hours to complete your upgrade to the{' '}
                <span className="font-medium">{TIER_LABELS[selectedTier!]}</span> plan.
              </p>
              <button
                onClick={handleCloseModal}
                className="mt-4 px-6 py-2 rounded-lg bg-gray-100 dark:bg-slate-700 text-sm font-medium text-gray-700 dark:text-slate-200 hover:bg-gray-200 dark:hover:bg-slate-600 transition-colors"
              >
                Close
              </button>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {UPGRADE_TIERS.filter(t => VALID_TIERS.indexOf(t) > VALID_TIERS.indexOf(tier)).map(t => {
                  const tLimits = TIER_CONFIG[t];
                  const tAccent = TIER_ACCENT[t];
                  const isSelected = selectedTier === t;
                  return (
                    <button
                      key={t}
                      onClick={() => setSelectedTier(t)}
                      className={`text-left rounded-xl border-2 p-5 transition-all ${
                        isSelected
                          ? `${tAccent.border} ring-2 ${tAccent.ring} ring-offset-2 dark:ring-offset-slate-900`
                          : 'border-gray-200 dark:border-slate-700 hover:border-gray-300 dark:hover:border-slate-600'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-base font-bold text-gray-900 dark:text-slate-100">{TIER_LABELS[t]}</span>
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${tAccent.badge}`}>
                          {formatCurrency(TIER_PRICES[t], 'KSH', 0)}/sub/mo
                        </span>
                      </div>
                      <p className="text-xs text-gray-400 dark:text-slate-500 mb-4">
                        Up to {tLimits.maxAdminAccounts === Infinity ? 'unlimited' : tLimits.maxAdminAccounts} admin{tLimits.maxAdminAccounts === 1 ? '' : 's'}
                      </p>
                      <ul className="space-y-1.5">
                        {Object.entries(UPGRADE_FEATURE_LABELS).map(([key, label]) => {
                          const enabled = tLimits.features[key as keyof typeof tLimits.features];
                          return (
                            <li key={key} className="flex items-center gap-2 text-xs">
                              {enabled
                                ? <Check size={12} className="text-green-500 flex-shrink-0" />
                                : <X size={12} className="text-gray-300 dark:text-slate-600 flex-shrink-0" />}
                              <span className={enabled ? 'text-gray-700 dark:text-slate-300' : 'text-gray-400 dark:text-slate-500'}>
                                {label}
                              </span>
                            </li>
                          );
                        })}
                      </ul>
                    </button>
                  );
                })}
              </div>
              <div className="flex justify-end pt-2">
                <button
                  onClick={handleRequestUpgrade}
                  disabled={!selectedTier}
                  className="flex items-center gap-2 px-6 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-medium transition-colors"
                >
                  Request upgrade
                  <ArrowRight size={15} />
                </button>
              </div>
            </div>
          )}
        </ModalBody>
      </Modal>
    </>
  );
};

export default PlanCard;
