import type { ReactNode } from 'react';
import { useTier } from '../context/TierContext';
import UpgradeBanner from './UpgradeBanner';
import { requiredTierForFeature, type FeatureFlag } from '../utils/tierConfig';

interface TierGateProps {
  feature: FeatureFlag;
  children: ReactNode;
}

const TierGate = ({ feature, children }: TierGateProps) => {
  const { hasFeature, tier } = useTier();

  if (hasFeature(feature)) {
    return <>{children}</>;
  }

  return (
    <UpgradeBanner
      currentTier={tier}
      requiredTier={requiredTierForFeature(feature)}
    />
  );
};

export default TierGate;
