// Frontend mirror of backend tierConfig.service.ts
// Keep in sync with cortex-backend/src/services/tierConfig.service.ts

export type TierName = 'basic' | 'pro' | 'enterprise';

export const VALID_TIERS: TierName[] = ['basic', 'pro', 'enterprise'];

export interface TierLimits {
  maxAdminAccounts: number;
  features: {
    advancedAnalytics: boolean;
    multiRouter: boolean;
    apiAccess: boolean;
    whiteLabelBranding: boolean;
  };
}

export type FeatureFlag = keyof TierLimits['features'];

export const TIER_CONFIG: Record<TierName, TierLimits> = {
  basic: {
    maxAdminAccounts: 1,
    features: {
      advancedAnalytics: false,
      multiRouter: false,
      apiAccess: false,
      whiteLabelBranding: false,
    },
  },
  pro: {
    maxAdminAccounts: 5,
    features: {
      advancedAnalytics: true,
      multiRouter: false,
      apiAccess: false,
      whiteLabelBranding: false,
    },
  },
  enterprise: {
    maxAdminAccounts: Infinity,
    features: {
      advancedAnalytics: true,
      multiRouter: true,
      apiAccess: true,
      whiteLabelBranding: true,
    },
  },
};

export function getTierLimits(tier: string): TierLimits {
  const name = VALID_TIERS.includes(tier as TierName) ? (tier as TierName) : 'basic';
  return TIER_CONFIG[name];
}

export function tierHasFeature(tier: string, feature: FeatureFlag): boolean {
  return getTierLimits(tier).features[feature];
}

export function requiredTierForFeature(feature: FeatureFlag): TierName {
  for (const t of VALID_TIERS) {
    if (TIER_CONFIG[t].features[feature]) return t;
  }
  return 'enterprise';
}

export const TIER_LABELS: Record<TierName, string> = {
  basic: 'Basic',
  pro: 'Pro',
  enterprise: 'Enterprise',
};

export const TIER_PRICES: Record<TierName, number> = {
  basic: 15,
  pro: 30,
  enterprise: 50,
};
