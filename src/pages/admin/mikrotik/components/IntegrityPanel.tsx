import { useState, useCallback } from 'react';
import {
  ShieldCheck, ShieldX,
  AlertTriangle, CheckCircle, Wifi, WifiOff,
  Ghost, DatabaseZap, Clock, ChevronDown, ChevronUp,
  Trash2, Users, Zap, TrendingUp,
} from 'lucide-react';
import MikroTikService from '@/services/admin/mikrotik.service';
import ClientService from '@/services/admin/client.service';
import useToast from '@/hooks/useToast';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import BulkImportModal from '../../clients/components/BulkImportModal';
import { Button } from '@/components/ui/Button';
import { extractApiError } from '@/services/utils';
import { accountsMatch, asAccountText, formatDate } from '@/utils';
import { useInvalidateMikrotik, useMikrotikIntegrityQuery } from '@/hooks/queries/useMikrotik';
import type { IntegrityIssue, IntegrityReport, PhantomIssue } from '../types';

function scoreColor(score: number) {
  if (score >= 95) return { bar: 'bg-green-500', text: 'text-green-700 dark:text-green-400', bg: 'bg-green-50 dark:bg-green-900/20', gradient: 'from-green-50 dark:from-slate-800', borderL: 'border-l-green-500' };
  if (score >= 85) return { bar: 'bg-amber-500', text: 'text-amber-700 dark:text-amber-400', bg: 'bg-amber-50 dark:bg-amber-900/20', gradient: 'from-amber-50 dark:from-slate-800', borderL: 'border-l-amber-500' };
  return { bar: 'bg-red-500', text: 'text-red-700 dark:text-red-400', bg: 'bg-red-50 dark:bg-red-900/20', gradient: 'from-red-50 dark:from-slate-800', borderL: 'border-l-red-500' };
}

function scoreLabel(score: number) {
  if (score >= 95) return 'Excellent';
  if (score >= 85) return 'Needs Attention';
  return 'Critical Issues';
}

function filterByAccount<T extends { account: string }>(items: T[], query: string) {
  const needle = query.trim().toLowerCase();
  if (!needle) return items;
  return items.filter((item) => asAccountText(item.account).toLowerCase().includes(needle));
}

function AccountFilter({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <input
      type="search"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder="Filter accounts"
      className="mb-2 w-full rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs text-gray-900 placeholder:text-gray-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
    />
  );
}


function CategoryCard({ title, count, icon, colorTheme, type, items, onResolveAll, resolving }: { title: string; count: number; icon: React.ReactNode; colorTheme: string; type: string; items: IntegrityIssue[]; onResolveAll: (type: string, accounts: string[]) => void; resolving: boolean }) {
  const [expanded, setExpanded] = useState(false);

  const colors = {
    red:    { card: 'border border-gray-100 dark:border-slate-700/50 border-l-4 border-l-red-500 bg-gradient-to-br from-red-50 dark:from-slate-800 to-white dark:to-slate-800 shadow-lg hover:shadow-xl transition-all duration-300',     badge: 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300',     btn: 'bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white shadow-sm',     iconBg: 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400' },
    amber:  { card: 'border border-gray-100 dark:border-slate-700/50 border-l-4 border-l-amber-500 bg-gradient-to-br from-amber-50 dark:from-slate-800 to-white dark:to-slate-800 shadow-lg hover:shadow-xl transition-all duration-300', badge: 'bg-amber-100 dark:bg-amber-900/30 text-amber-800 dark:text-amber-300', btn: 'bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 text-white shadow-sm', iconBg: 'bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400' },
    gray:   { card: 'border border-gray-100 dark:border-slate-700/50 border-l-4 border-l-gray-500 bg-gradient-to-br from-gray-50 dark:from-slate-800 to-white dark:to-slate-800 shadow-lg hover:shadow-xl transition-all duration-300',   badge: 'bg-gray-100 dark:bg-slate-700 text-gray-800 dark:text-slate-200',   btn: 'bg-gradient-to-r from-gray-600 to-gray-700 hover:from-gray-700 hover:to-gray-800 text-white shadow-sm',   iconBg: 'bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-slate-400' },
    purple: { card: 'border border-gray-100 dark:border-slate-700/50 border-l-4 border-l-purple-500 bg-gradient-to-br from-purple-50 dark:from-slate-800 to-white dark:to-slate-800 shadow-lg hover:shadow-xl transition-all duration-300', badge: 'bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-300', btn: 'bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white shadow-sm', iconBg: 'bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400' },
  };
  const c = (colors as Record<string, { card: string; badge: string; btn: string; iconBg: string }>)[colorTheme] || colors.gray;

  const canFixAll = type === 'revenueLeaks' || type === 'serviceDisruptions';

  return (
    <div className={`rounded-xl ${c.card}`}>
      <div className="flex items-center justify-between p-4">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-lg ${c.iconBg}`}>{icon}</div>
          <div>
            <p className="text-sm font-semibold text-gray-800 dark:text-slate-200">{title}</p>
            <p className={`text-xs font-bold px-2 py-0.5 rounded-full inline-block mt-0.5 ${c.badge}`}>
              {count} account{count !== 1 ? 's' : ''}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {count > 0 && canFixAll && (
            <button
              onClick={() => onResolveAll(type, items.map((i) => i.account))}
              disabled={resolving}
              className={`text-xs px-3 py-1.5 rounded-lg font-semibold transition-colors disabled:opacity-50 ${c.btn}`}
            >
              {resolving ? 'Fixing…' : 'Fix All'}
            </button>
          )}
          {count > 0 && (
            <button
              onClick={() => setExpanded(v => !v)}
              className="p-1.5 text-gray-500 dark:text-slate-400 hover:text-gray-700 hover:bg-white/60 rounded-lg transition-colors"
            >
              {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>
          )}
        </div>
      </div>

      {expanded && count > 0 && (
        <div className="border-t border-gray-200 dark:border-slate-700/60 px-4 pb-4 pt-3">
          <div className="max-h-80 space-y-2 overflow-y-auto">
            {items.map((item) => (
              <IssueRow key={item.account} item={item} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function IssueRow({ item }: { item: { account: string; dbStatus?: string; routerState?: string; package?: string; subscription?: { status: string } } }) {
  return (
    <div className="flex items-center justify-between bg-white dark:bg-slate-800/70 rounded-lg px-3 py-2 text-xs">
      <div className="min-w-0 flex-1">
        <p className="font-mono font-semibold text-gray-900 dark:text-slate-100 truncate">{item.account}</p>
        <div className="flex items-center gap-3 mt-0.5 text-gray-500 dark:text-slate-400 flex-wrap">
          <span>DB: <span className="font-medium">{item.dbStatus}</span></span>
          <span>Router: <span className="font-medium">{item.routerState}</span></span>
          {item.package && <span>Profile: <span className="font-medium">{item.package}</span></span>}
          {item.subscription && (
            <span>Sub: <span className="font-medium">{item.subscription.status}</span></span>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Advisory: Not on Router ────────────────────────────────────────────────────
// These are DB clients whose PPP secret was never created on the router, or
// was deleted directly on the router outside of Cortex. Recommend deletion.

function NotOnRouterCard({
  count,
  items,
  onDelete,
  deleteBusy,
  activeDeleteAccount,
}: {
  count: number;
  items: IntegrityIssue[];
  onDelete: (item: IntegrityIssue) => void;
  deleteBusy: boolean;
  activeDeleteAccount: string | null;
}) {
  const [expanded, setExpanded] = useState(count > 0);
  const [accountQuery, setAccountQuery] = useState('');
  const visibleItems = filterByAccount(items, accountQuery);

  return (
    <div>
      <div className="flex items-center justify-between p-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-slate-400">
            <DatabaseZap size={18} />
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-800 dark:text-slate-200">Orphaned Billing Records</p>
            <p className="text-xs font-bold px-2 py-0.5 rounded-full inline-block mt-0.5 bg-gray-100 dark:bg-slate-700 text-gray-800 dark:text-slate-200">
              {count} account{count !== 1 ? 's' : ''}
            </p>
          </div>
        </div>
        {count > 0 && (
          <button
            onClick={() => setExpanded(v => !v)}
            className="p-1.5 text-gray-500 dark:text-slate-400 hover:text-gray-700 hover:bg-white/60 rounded-lg transition-colors"
          >
            {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>
        )}
      </div>

      {count > 0 && (
        <div className="mx-4 mb-4 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800/30 p-3 text-xs space-y-1">
          <p className="font-semibold text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
            <AlertTriangle size={13} />
            Action required: remove stale billing records
          </p>
          <p className="text-amber-700 dark:text-amber-400 leading-relaxed">
            These clients exist in the billing database but have <strong>no matching PPP secret on the router</strong>.
            They cannot connect to the internet and will never be auto-disabled correctly.
          </p>
          <p className="text-amber-700 dark:text-amber-400 leading-relaxed">
            <strong>Recommended:</strong> delete these stale records below, or re-create them on the router if they were accidentally removed.
          </p>
        </div>
      )}

      {expanded && count > 0 && (
        <div className="border-t border-gray-200 dark:border-slate-700/60 px-4 pb-4 pt-3">
          {count > 8 && (
            <AccountFilter value={accountQuery} onChange={setAccountQuery} />
          )}
          <div className="max-h-80 space-y-2 overflow-y-auto">
            {visibleItems.length === 0 ? (
              <p className="py-3 text-center text-xs text-gray-400 dark:text-slate-500">No accounts match</p>
            ) : (
              visibleItems.map((item) => (
                <div key={item.account} className="flex items-center justify-between bg-white dark:bg-slate-800/70 rounded-lg px-3 py-2 text-xs">
                  <div className="min-w-0 flex-1">
                    <p className="font-mono font-semibold text-gray-900 dark:text-slate-100 truncate">{item.account}</p>
                    <div className="flex items-center gap-3 mt-0.5 text-gray-500 dark:text-slate-400 flex-wrap">
                      <span>DB: <span className="font-medium">{item.dbStatus}</span></span>
                      {item.package && <span>Profile: <span className="font-medium">{item.package}</span></span>}
                      {item.subscription && <span>Sub: <span className="font-medium">{item.subscription.status}</span></span>}
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onDelete(item)}
                    disabled={deleteBusy}
                    loading={deleteBusy && activeDeleteAccount === item.account}
                    className="ml-3 flex-shrink-0 text-red-600 border-red-200 hover:bg-red-50 dark:border-red-800/40 dark:hover:bg-red-900/20"
                  >
                    {!(deleteBusy && activeDeleteAccount === item.account) && <Trash2 size={12} />}
                    Delete
                  </Button>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ── Advisory: Phantom Accounts ─────────────────────────────────────────────────
// These are PPP secrets on the router with no corresponding billing DB record.
// They haven't been migrated/onboarded to Cortex yet — manual router management.

function PhantomAccountsCard({
  count,
  items,
  onOnboard,
  onImportAll,
  openingImport,
}: {
  count: number;
  items: PhantomIssue[];
  onOnboard: (account: string) => void;
  onImportAll: (accounts: string[]) => void;
  openingImport: boolean;
}) {
  const [expanded, setExpanded] = useState(count > 0);
  const [accountQuery, setAccountQuery] = useState('');
  const visibleItems = filterByAccount(items, accountQuery);

  return (
    <div>
      <div className="flex items-center justify-between p-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400">
            <Ghost size={18} />
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-800 dark:text-slate-200">Phantom Accounts</p>
              <p className="text-xs font-bold px-2 py-0.5 rounded-full inline-block mt-0.5 bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-300">
              {count} account{count !== 1 ? 's' : ''}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {count > 0 && (
            <button
              onClick={() => onImportAll(items.map((i) => i.account))}
              disabled={openingImport}
              className="text-xs px-3 py-1.5 rounded-lg font-semibold transition-colors disabled:opacity-50 bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white shadow-sm"
            >
              {openingImport ? 'Opening…' : 'Import All'}
            </button>
          )}
          {count > 0 && (
            <button
              onClick={() => setExpanded(v => !v)}
              className="p-1.5 text-gray-500 dark:text-slate-400 hover:text-gray-700 hover:bg-white/60 rounded-lg transition-colors"
            >
              {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>
          )}
        </div>
      </div>

      {count > 0 && (
        <div className="mx-4 mb-4 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800/30 p-3 text-xs space-y-2">
          <p className="font-semibold text-blue-800 dark:text-blue-300 flex items-center gap-1.5">
            <Users size={13} />
            These accounts are managed manually on the router
          </p>
          <p className="text-blue-700 dark:text-blue-400 leading-relaxed">
            These PPP secrets exist on your MikroTik but are <strong>not in the billing system</strong>.
            They are being managed the old way — manually, without automated billing, usage tracking, or SMS notifications.
          </p>
          <p className="text-blue-700 dark:text-blue-400 leading-relaxed">
            <strong>Recommended:</strong> onboard them to Cortex so they benefit from automated renewals,
            credit balance top-ups, grace periods, expiry reminders, and one-click disabling when they don't pay.
          </p>
        </div>
      )}

      {expanded && count > 0 && (
        <div className="border-t border-gray-200 dark:border-slate-700/60 px-4 pb-4 pt-3">
          {count > 8 && (
            <AccountFilter value={accountQuery} onChange={setAccountQuery} />
          )}
          <div className="max-h-80 space-y-2 overflow-y-auto">
            {visibleItems.length === 0 ? (
              <p className="py-3 text-center text-xs text-gray-400 dark:text-slate-500">No accounts match</p>
            ) : (
              visibleItems.map((item) => (
                <div key={item.account} className="flex items-center justify-between bg-white dark:bg-slate-800/70 rounded-lg px-3 py-2 text-xs">
                  <div className="min-w-0 flex-1">
                    <p className="font-mono font-semibold text-gray-900 dark:text-slate-100 truncate">{item.account}</p>
                    <span className="text-gray-500 dark:text-slate-400">Router: <span className="font-medium">{item.routerState}</span></span>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onOnboard(item.account)}
                    disabled={openingImport}
                    className="ml-3 flex-shrink-0 text-purple-600 border-purple-200 hover:bg-purple-50 dark:border-purple-800/40 dark:hover:bg-purple-900/20"
                  >
                    <Zap size={12} />
                    Onboard
                  </Button>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

const IntegrityPanel = () => {
  const toast = useToast();
  const integrityQuery = useMikrotikIntegrityQuery();
  const { setIntegrity } = useInvalidateMikrotik();
  const report = integrityQuery.data ?? null;
  const [checking, setChecking] = useState(false);
  const [resolving, setResolving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<IntegrityIssue | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState<string | null>(null);
  const [resolvingDeleteAccount, setResolvingDeleteAccount] = useState<string | null>(null);

  const [importOpen, setImportOpen] = useState(false);
  const [preselectAccounts, setPreselectAccounts] = useState<string[]>([]);
  const [importSearchTerm, setImportSearchTerm] = useState('');
  const [existingClients, setExistingClients] = useState<{ account: string }[]>([]);
  const [loadingClientsForImport, setLoadingClientsForImport] = useState(false);

  const runCheck = useCallback(async (options?: { silent?: boolean }) => {
    setChecking(true);
    try {
      const res = await MikroTikService.checkIntegrity();
      if (res.success) {
        await setIntegrity((res.data as IntegrityReport) || null);
        if (!options?.silent) toast.success('Integrity check complete');
      } else {
        toast.error(res.message || 'Check failed');
      }
    } catch (err) {
      toast.error((err as Error)?.message || 'Integrity check failed');
    } finally {
      setChecking(false);
    }
  }, [setIntegrity, toast]);

  const resolveClientId = useCallback(async (item: IntegrityIssue): Promise<number | null> => {
    if (item.clientId) return item.clientId;
    try {
      const result = await ClientService.searchByAccount(item.account);
      const match = (result.data as { id: number; account: string }[] | undefined)?.find(
        (c) => accountsMatch(c.account, item.account)
      );
      return match?.id ?? null;
    } catch {
      return null;
    }
  }, []);

  const handleDeleteRequest = useCallback(async (item: IntegrityIssue) => {
    if (deleteTarget || deleting || resolvingDeleteAccount) return;

    if (!item.clientId) {
      setResolvingDeleteAccount(item.account);
      try {
        const clientId = await resolveClientId(item);
        if (!clientId) {
          toast.error(`Could not find client record for ${item.account}`);
          return;
        }
        setDeleteTarget({ ...item, clientId });
      } finally {
        setResolvingDeleteAccount(null);
      }
    } else {
      setDeleteTarget(item);
    }
  }, [deleteTarget, deleting, resolveClientId, resolvingDeleteAccount, toast]);

  const deleteBusy = !!deleteTarget || deleting || !!resolvingDeleteAccount;
  const activeDeleteAccount = deleting
    ? deletingAccount
    : resolvingDeleteAccount ?? deleteTarget?.account ?? null;

  const refreshExistingClients = useCallback(async () => {
    const clients = await ClientService.getAll();
    const mapped = (clients as { account: string }[]).map((c) => ({ account: c.account }));
    setExistingClients(mapped);
    return mapped;
  }, []);

  const handleConfirmDelete = useCallback(async () => {
    if (!deleteTarget?.clientId) return;
    setDeleting(true);
    setDeletingAccount(deleteTarget.account);
    try {
      await ClientService.delete(deleteTarget.clientId);
      toast.success('Client deleted successfully');
      setDeleteTarget(null);
      try {
        await refreshExistingClients();
      } catch {
        // non-fatal — import modal may show stale alreadyExists until next fetch
      }
      await runCheck({ silent: true });
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to delete client'));
    } finally {
      setDeleting(false);
      setDeletingAccount(null);
    }
  }, [deleteTarget, refreshExistingClients, runCheck, toast]);

  const ensureExistingClients = useCallback(async () => {
    if (existingClients.length > 0) return existingClients;
    setLoadingClientsForImport(true);
    try {
      return await refreshExistingClients();
    } catch (err) {
      toast.error('Failed to load clients for import');
      throw err;
    } finally {
      setLoadingClientsForImport(false);
    }
  }, [existingClients, refreshExistingClients, toast]);

  const openImportModal = useCallback(async (accounts: string[]) => {
    try {
      await ensureExistingClients();
      setPreselectAccounts(accounts);
      setImportSearchTerm(accounts.length === 1 ? accounts[0] : '');
      setImportOpen(true);
    } catch {
      // toast already shown
    }
  }, [ensureExistingClients]);

  const handleImportClose = useCallback(() => {
    setImportOpen(false);
    setPreselectAccounts([]);
    setImportSearchTerm('');
  }, []);

  const handleImportSuccess = useCallback(async () => {
    try {
      await refreshExistingClients();
    } catch {
      // non-fatal — modal already closed
    }
    await runCheck({ silent: true });
  }, [refreshExistingClients, runCheck]);

  const resolveAll = useCallback(async (type: string, accounts: string[]) => {
    if (accounts.length === 0) return;
    setResolving(true);
    try {
      const res = await MikroTikService.resolveIntegrityIssues(type, accounts);
      if (res.success) {
        const { resolved, failed } = (res.data || { resolved: [], failed: [] }) as { resolved: string[]; failed: string[] };
        if (resolved.length > 0) toast.success(`Fixed ${resolved.length} account${resolved.length > 1 ? 's' : ''}`);
        if (failed.length > 0) toast.error(`${failed.length} account${failed.length > 1 ? 's' : ''} failed — check logs`);
        await runCheck();
      } else {
        toast.error(res.message || 'Resolution failed');
      }
    } catch (err) {
      toast.error((err as Error)?.message || 'Failed to resolve issues');
    } finally {
      setResolving(false);
    }
  }, [runCheck, toast]);

  const s = report?.summary;
  const scoreColors = scoreColor(s?.integrityScore ?? 0);
  const unmanaged = s ? s.phantomAccounts : 0;

  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg border-t-4 border-indigo-600 overflow-hidden">
      {/* Header */}
      <div className="p-6 border-b border-gray-100 dark:border-slate-700/50 flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-4">
          <div className="p-3 rounded-lg bg-indigo-100 dark:bg-indigo-900/30">
            <ShieldCheck className="text-indigo-600 dark:text-indigo-400" size={24} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-indigo-900 dark:text-indigo-300">Router Integrity</h2>
            <p className="text-xs text-gray-500 dark:text-slate-400 leading-relaxed max-w-md">
              Cross-checks the billing database against live MikroTik PPP secrets to surface revenue leaks, service disruptions, and unmanaged accounts.
            </p>
            <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">
              {report
                ? `Last checked: ${formatDate(report.checkedAt, 'full')}`
                : 'No data yet — run a check or wait for the nightly scan (2 AM)'}
            </p>
          </div>
        </div>
        <Button
          onClick={() => runCheck()}
          disabled={checking || resolving}
          loading={checking}
        >
          {checking ? 'Checking…' : 'Run Check'}
        </Button>
      </div>

      <div className="p-6 space-y-5">

        {/* ── Critical alerts ── */}
        {s && s.revenueLeaks > 0 && (
          <div className="flex items-start gap-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/30 rounded-xl p-4">
            <AlertTriangle className="text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" size={20} />
            <div>
              <p className="text-sm font-bold text-red-800 dark:text-red-300">
                {s.revenueLeaks} client{s.revenueLeaks > 1 ? 's are' : ' is'} receiving free internet
              </p>
              <p className="text-xs text-red-600 dark:text-red-400 mt-0.5">
                These accounts are marked DISABLED in the billing database but are still ENABLED on the router. Revenue is being lost — use "Fix All" below.
              </p>
            </div>
          </div>
        )}

        {s && s.revenueLeaks === 0 && s.serviceDisruptions === 0 && (
          <div className="flex items-center gap-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800/30 rounded-xl p-4">
            <CheckCircle className="text-green-600 dark:text-green-400 flex-shrink-0" size={20} />
            <p className="text-sm font-semibold text-green-800 dark:text-green-300">
              All accounts are in sync — no critical mismatches found
            </p>
          </div>
        )}

        {/* ── Horizontal score + automation panels ── */}
        {s && (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">

            {/* Sync Integrity score */}
            <div className={`rounded-xl border border-gray-100 dark:border-slate-700/50 border-l-4 ${scoreColors.borderL} bg-gradient-to-br ${scoreColors.gradient} to-white dark:to-slate-800 p-6 shadow-lg hover:shadow-xl transition-all duration-300`}>
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-4xl font-black text-gray-900 dark:text-slate-100">{s.integrityScore}%</span>
                    <span className={`text-sm font-semibold ${scoreColors.text}`}>{scoreLabel(s.integrityScore)}</span>
                  </div>
                  <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">Sync Integrity</p>
                </div>
                <div className={`p-3 rounded-lg ${scoreColors.bg}`}>
                  <ShieldCheck className={scoreColors.text} size={24} />
                </div>
              </div>
              <div className="h-2.5 bg-white dark:bg-slate-800/60 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-700 ${scoreColors.bar}`}
                  style={{ width: `${s.integrityScore}%` }}
                />
              </div>
              <div className="flex justify-between text-xs text-gray-500 dark:text-slate-400 mt-2">
                <span>{s.totalDbAccounts} billing accounts</span>
                <span>{s.totalRouterAccounts} router accounts</span>
              </div>
              {s.syncPending > 0 && (
                <div className="mt-3 flex items-center gap-2 text-xs text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800/40 px-3 py-2 rounded-lg">
                  <Clock size={12} />
                  {s.syncPending} retry job{s.syncPending > 1 ? 's' : ''} still in-flight
                </div>
              )}
            </div>

            {/* Automation Rate — onboarding nudge */}
            <div className="rounded-xl border border-gray-100 dark:border-slate-700/50 border-l-4 border-l-blue-500 bg-gradient-to-br from-blue-50 dark:from-slate-800 to-white dark:to-slate-800 p-6 shadow-lg hover:shadow-xl transition-all duration-300 relative overflow-hidden">
              {/* Decorative background element */}
              <div className="absolute -right-6 -top-6 w-24 h-24 bg-blue-200/30 rounded-full" />
              <div className="absolute -right-2 top-8 w-12 h-12 bg-indigo-200/20 rounded-full" />

              <div className="relative">
                <div className="flex items-start justify-between mb-1">
                  <div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-4xl font-black text-blue-900 dark:text-blue-200">{s.automationRate}%</span>
                      {s.automationRate < 100 && (
                        <span className="text-xs font-semibold text-blue-500 dark:text-blue-400 bg-blue-100 dark:bg-blue-900/30 px-2 py-0.5 rounded-full">
                          {unmanaged > 0 ? `${unmanaged} unmanaged` : 'fully automated'}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-blue-600 dark:text-blue-400 font-medium mt-0.5">Automation Rate</p>
                  </div>
                  <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                    <Zap className="text-blue-600 dark:text-blue-400" size={24} />
                  </div>
                </div>

                <div className="h-2.5 bg-white dark:bg-slate-800/60 rounded-full overflow-hidden mt-3">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-blue-500 to-indigo-500 transition-all duration-700"
                    style={{ width: `${Math.min(s.automationRate, 100)}%` }}
                  />
                </div>

                {unmanaged > 0 ? (
                  <div className="mt-3 space-y-2">
                    <p className="text-xs font-semibold text-blue-800 dark:text-blue-300 flex items-center gap-1.5">
                      <Users size={13} />
                      {unmanaged} router account{unmanaged > 1 ? 's are' : ' is'} still managed manually
                    </p>
                    <p className="text-xs text-blue-600 dark:text-blue-400 leading-relaxed">
                      Migrate them to Cortex billing and unlock automated renewals, SMS alerts, credit balance management, and grace period control.
                    </p>
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-indigo-700 dark:text-indigo-300 bg-indigo-100 dark:bg-indigo-900/30 px-3 py-2 rounded-lg mt-1">
                      <TrendingUp size={13} />
                      <span>These accounts show up as "Phantom Accounts" below</span>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-green-700 dark:text-green-400 font-semibold mt-3 flex items-center gap-1.5">
                    <CheckCircle size={13} />
                    All router accounts are managed by Cortex
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ── Category cards ── */}
        {report && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <CategoryCard
              title="Revenue Leaks"
              count={report.summary.revenueLeaks}
              icon={<WifiOff size={18} />}
              colorTheme="red"
              type="revenueLeaks"
              items={report.revenueLeaks}
              onResolveAll={resolveAll}
              resolving={resolving}
            />
            <CategoryCard
              title="Service Disruptions"
              count={report.summary.serviceDisruptions}
              icon={<Wifi size={18} />}
              colorTheme="amber"
              type="serviceDisruptions"
              items={report.serviceDisruptions}
              onResolveAll={resolveAll}
              resolving={resolving}
            />

            {/* Orphaned Billing Records — advisory card */}
              <div className="rounded-xl border border-gray-100 dark:border-slate-700/50 border-l-4 border-l-gray-500 bg-gradient-to-br from-gray-50 dark:from-slate-800 to-white dark:to-slate-800 shadow-lg hover:shadow-xl transition-all duration-300">
              <NotOnRouterCard
                count={report.summary.notOnRouter}
                items={report.notOnRouter}
                onDelete={handleDeleteRequest}
                deleteBusy={deleteBusy}
                activeDeleteAccount={activeDeleteAccount}
              />
            </div>

            {/* Phantom Accounts — advisory card */}
              <div className="rounded-xl border border-gray-100 dark:border-slate-700/50 border-l-4 border-l-purple-500 bg-gradient-to-br from-purple-50 dark:from-slate-800 to-white dark:to-slate-800 shadow-lg hover:shadow-xl transition-all duration-300">
              <PhantomAccountsCard
                count={report.summary.phantomAccounts}
                items={report.phantomAccounts}
                onOnboard={(account) => openImportModal([account])}
                onImportAll={openImportModal}
                openingImport={loadingClientsForImport}
              />
            </div>
          </div>
        )}

        {/* Empty state */}
        {!report && !checking && (
          <div className="text-center py-8 text-gray-400 dark:text-slate-500">
            <ShieldX size={40} className="mx-auto mb-3 opacity-40" />
            <p className="text-sm font-medium">No integrity data available</p>
            <p className="text-xs mt-1">Run a check above, or wait for the nightly scan at 2 AM</p>
          </div>
        )}
      </div>

      <ConfirmDialog
        isOpen={!!deleteTarget}
        title="Permanently Delete Client?"
        message={
          deleteTarget
            ? `This will permanently delete ${deleteTarget.account} from the billing system.\n\nThis client has no PPP secret on the router. Subscriptions and credit balance will be removed.\n\nPayment transaction records are preserved for financial audit. This action cannot be undone.`
            : undefined
        }
        confirmLabel="Delete Permanently"
        variant="danger"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <BulkImportModal
        isOpen={importOpen}
        onClose={handleImportClose}
        existingClients={existingClients}
        onImportSuccess={handleImportSuccess}
        preselectAccounts={preselectAccounts}
        initialSearchTerm={importSearchTerm}
      />
    </div>
  );
};

export default IntegrityPanel;
