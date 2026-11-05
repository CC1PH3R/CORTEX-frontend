import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import tenantService from '@/services/superadmin/tenant.service';
import useToast from '@/hooks/useToast';
import Button from '@/components/ui/Button/Button';
import { FormField, Input } from '@/components/ui/Form';

const TenantReferralPanel = ({ tenantId }: { tenantId: number }) => {
  const toast = useToast();
  const queryClient = useQueryClient();
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const queryKey = ['superadmin', 'tenant-referral', tenantId] as const;

  const query = useQuery({
    queryKey,
    queryFn: async () => {
      const result = await tenantService.getTenantReferral(tenantId);
      if (!result.success) throw new Error(result.error);
      return result.data;
    },
  });

  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey });
    void queryClient.invalidateQueries({ queryKey: ['superadmin', 'referrals'] });
  };

  const saveCode = async () => {
    if (!query.isSuccess || query.data) return;
    setBusy(true);
    const result = await tenantService.setTenantReferral(tenantId, code.trim().toLowerCase());
    setBusy(false);
    if (!result.success) {
      toast.error(result.error);
      return;
    }
    toast.success(code.trim() ? 'Referral code saved' : 'Referral cleared');
    setCode('');
    refresh();
  };

  const act = async (action: 'qualify' | 'reject') => {
    if (!query.data) return;
    setBusy(true);
    const result = action === 'qualify'
      ? await tenantService.qualifyReferral(query.data.id)
      : await tenantService.rejectReferral(query.data.id);
    setBusy(false);
    if (!result.success) {
      toast.error(result.error);
      return;
    }
    toast.success(action === 'qualify' ? 'Referral confirmed' : 'Referral rejected');
    refresh();
  };

  const referral = query.data;

  return (
    <div className="bg-white dark:bg-slate-800 rounded-lg border border-gray-200 dark:border-slate-700 p-4">
      <h2 className="text-sm font-semibold text-gray-800 dark:text-slate-200 mb-2">Referral</h2>
      {query.isPending ? (
        <p className="text-sm text-gray-500 dark:text-slate-400">Loading referral…</p>
      ) : query.isError ? (
        <div className="space-y-3">
          <p className="text-sm text-gray-600 dark:text-slate-300">
            Could not load the referral for this ISP.
          </p>
          <Button size="sm" variant="ghost" disabled={busy} onClick={() => void query.refetch()}>
            Retry
          </Button>
        </div>
      ) : referral ? (
        <div className="space-y-3">
          <p className="text-sm text-gray-600 dark:text-slate-300">
            Referred by {referral.referrer.displayName} ({referral.code}). Status: {referral.status.toLowerCase()}.
          </p>
          {referral.status === 'PROVISIONED' && (
            <div className="flex gap-2">
              <Button size="sm" disabled={busy} onClick={() => act('qualify')}>Confirm</Button>
              <Button size="sm" variant="ghost" disabled={busy} onClick={() => act('reject')}>Reject</Button>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          <FormField label="Referral code" helperText="Referring ISP subdomain. Leave empty if none.">
            <Input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="starlight"
            />
          </FormField>
          <Button size="sm" disabled={busy} onClick={saveCode}>Save</Button>
        </div>
      )}
    </div>
  );
};

export default TenantReferralPanel;
