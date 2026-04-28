import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import { useAuth } from './AuthContext';
import billingService from '../services/admin/billing.service';
import {
  getTierLimits,
  tierHasFeature,
  type TierName,
  type TierLimits,
  type FeatureFlag,
} from '../utils/tierConfig';

interface TierContextValue {
  tier: TierName;
  limits: TierLimits;
  hasFeature: (feature: FeatureFlag) => boolean;
}

const TierContext = createContext<TierContextValue | undefined>(undefined);

export const TierProvider = ({ children }: { children: ReactNode }) => {
  const { user } = useAuth();
  const [tier, setTier] = useState<TierName>('basic');

  useEffect(() => {
    if (user?.role !== 'ADMIN') return;

    billingService.getAccountInfo()
      .then((res: { data?: { tenant?: { subscriptionTier?: string } } }) => {
        const raw = res?.data?.tenant?.subscriptionTier ?? 'basic';
        const safeTier = (['basic', 'pro', 'enterprise'] as TierName[]).includes(raw as TierName)
          ? (raw as TierName)
          : 'basic';
        setTier(safeTier);
      })
      .catch(() => {
        // Fail safe: default to basic
      });
  }, [user]);

  const limits = getTierLimits(tier);
  const hasFeature = (feature: FeatureFlag) => tierHasFeature(tier, feature);

  return (
    <TierContext.Provider value={{ tier, limits, hasFeature }}>
      {children}
    </TierContext.Provider>
  );
};

export const useTier = () => {
  const ctx = useContext(TierContext);
  if (!ctx) throw new Error('useTier must be used inside TierProvider');
  return ctx;
};

// Re-export useAuth so callers have a single import path if needed
export { useAuth };
