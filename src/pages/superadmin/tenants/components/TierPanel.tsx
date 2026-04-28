import { useState } from 'react';
import { Crown, Save } from 'lucide-react';
import { tenantService } from '../../../../services/superadmin';
import { Card, CardHeader, CardBody } from '../../../../components/ui/Card';
import Button from '../../../../components/ui/Button/Button';
import { FormField, Input, Select } from '../../../../components/ui/Form';
import useToast from '../../../../hooks/useToast';
import { VALID_TIERS, TIER_LABELS, TIER_PRICES, type TierName } from '../../../../utils/tierConfig';

const TIER_OPTIONS = VALID_TIERS.map(t => ({ value: t, label: `${TIER_LABELS[t]} (KES ${TIER_PRICES[t]}/subscriber/mo)` }));

interface TierPanelProps {
  tenantId: number;
  currentTier: string;
  currentPrice: number;
  onSaved?: (tier: string, price: number) => void;
}

const TierPanel = ({ tenantId, currentTier, currentPrice, onSaved }: TierPanelProps) => {
  const toast = useToast();
  const [tier, setTier] = useState<TierName>(
    VALID_TIERS.includes(currentTier as TierName) ? (currentTier as TierName) : 'basic'
  );
  const [price, setPrice] = useState<string>(String(currentPrice));
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    const priceVal = parseFloat(price);
    if (isNaN(priceVal) || priceVal <= 0) {
      toast.error('Price per client must be a positive number');
      return;
    }

    setSaving(true);
    const result = await tenantService.updateTenantTier(tenantId, tier, priceVal);
    setSaving(false);

    if (result.success) {
      toast.success('Tier updated successfully');
      onSaved?.(tier, priceVal);
    } else {
      toast.error(result.error ?? 'Failed to update tier');
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Crown size={18} className="text-amber-500" />
          <span className="font-semibold text-gray-800 dark:text-slate-200">Subscription Tier</span>
        </div>
      </CardHeader>
      <CardBody>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField label="Plan">
            <Select
              value={tier}
              onChange={e => setTier(e.target.value as TierName)}
              options={TIER_OPTIONS}
            />
          </FormField>

          <FormField label="Price per client (KES)">
            <Input
              type="number"
              min="1"
              step="0.01"
              value={price}
              onChange={e => setPrice(e.target.value)}
              placeholder="e.g. 15"
            />
          </FormField>
        </div>

        <div className="mt-4 flex justify-end">
          <Button
            variant="primary"
            onClick={handleSave}
            disabled={saving}
            icon={saving ? undefined : <Save size={15} />}
          >
            {saving ? 'Saving…' : 'Save tier'}
          </Button>
        </div>
      </CardBody>
    </Card>
  );
};

export default TierPanel;
