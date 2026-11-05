import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import tenantService, { type PendingReferral } from '@/services/superadmin/tenant.service';
import useToast from '@/hooks/useToast';
import Button from '@/components/ui/Button/Button';

const PendingReferrals = () => {
  const toast = useToast();
  const queryClient = useQueryClient();
  const [busyId, setBusyId] = useState<number | null>(null);

  const query = useQuery({
    queryKey: ['superadmin', 'referrals'],
    queryFn: async (): Promise<PendingReferral[]> => {
      const result = await tenantService.listReferrals();
      if (!result.success) throw new Error(result.error);
      return result.data ?? [];
    },
  });

  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: ['superadmin', 'referrals'] });
  };

  const act = async (id: number, action: 'qualify' | 'reject') => {
    setBusyId(id);
    const result = action === 'qualify'
      ? await tenantService.qualifyReferral(id)
      : await tenantService.rejectReferral(id);
    setBusyId(null);
    if (!result.success) {
      toast.error(result.error);
      return;
    }
    toast.success(action === 'qualify' ? 'Referral confirmed' : 'Referral rejected');
    refresh();
  };

  const rows = (query.data ?? []).filter((row) => row.status === 'PROVISIONED' || row.creditRemaining > 0);
  if (query.isLoading || rows.length === 0) return null;

  return (
    <div className="bg-white dark:bg-slate-800 rounded-lg border border-gray-200 dark:border-slate-700 p-6">
      <h2 className="text-base font-semibold text-gray-900 dark:text-slate-100 mb-1">Pending referrals</h2>
      <p className="text-sm text-gray-500 dark:text-slate-400 mb-4">
        Confirm after the new ISP is onboarded. That writes the invoice credit.
      </p>
      <ul className="divide-y divide-gray-100 dark:divide-slate-700">
        {rows.map((row) => (
          <li key={row.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3">
            <div className="text-sm">
              <p className="text-gray-900 dark:text-slate-100">
                {row.referrer.displayName}
                <span className="text-gray-400"> → </span>
                {row.referred.displayName}
              </p>
              <p className="text-xs text-gray-500 dark:text-slate-400">
                {row.status === 'PROVISIONED' ? 'Waiting for confirm' : `KES ${row.creditRemaining} still to apply`}
                {' · '}
                code {row.referrer.subdomain}
              </p>
            </div>
            {row.status === 'PROVISIONED' && (
              <div className="flex gap-2">
                <Button size="sm" disabled={busyId === row.id} onClick={() => act(row.id, 'qualify')}>
                  Confirm
                </Button>
                <Button size="sm" variant="ghost" disabled={busyId === row.id} onClick={() => act(row.id, 'reject')}>
                  Reject
                </Button>
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default PendingReferrals;
