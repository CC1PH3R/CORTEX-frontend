import { useState, useEffect, useRef, useMemo } from 'react';
import { Upload, AlertCircle, CheckCircle } from 'lucide-react';
import { Button, LoadingSpinner, Modal, ModalBody, ModalFooter, ModalHeader, SearchInput } from '@/components/ui';
import { useToast } from '@/hooks';
import { usePackagesQuery } from '@/hooks/queries';
import SyncService from '@/services/admin/sync.service';
import { extractApiError } from '@/services/utils';
import { accountsMatch, asAccountText } from '@/utils';

type RouterClient = {
  name: string;
  profile?: string;
  alreadyExists?: boolean;
  disabled?: boolean;
  invalidAccount?: boolean;
};

type SkippedDetail = { account: string; reason: string };

type SyncClientsResponse = {
  success?: boolean;
  imported?: number;
  skipped?: number;
  errors?: number;
  skippedDetails?: SkippedDetail[];
};

function isExistingAccount(name: string, existingClients: { account: string }[]) {
  return existingClients.some((c) => accountsMatch(c.account, name));
}

function isPackageMissing(profile: string | undefined, knownProfiles: Set<string> | null) {
  if (!knownProfiles) return false;
  return !knownProfiles.has(profile ?? '');
}

function canSelect(client: RouterClient, knownProfiles: Set<string> | null) {
  return !client.invalidAccount && !client.alreadyExists && !isPackageMissing(client.profile, knownProfiles);
}

function buildPreselection(
  clients: RouterClient[],
  accounts: string[],
  searchTerm: string,
  knownProfiles: Set<string> | null
): { selected: Set<string>; search: string } {
  const toSelect = clients
    .filter((c) => canSelect(c, knownProfiles) && accounts.some((a) => accountsMatch(c.name, a)))
    .map((c) => c.name);

  let search = searchTerm;
  if (!search && accounts.length === 1) {
    search = accounts[0];
  }

  return { selected: new Set(toSelect), search };
}

export default function BulkImportModal({
  isOpen,
  onClose,
  existingClients,
  onImportSuccess,
  preselectAccounts = [],
  initialSearchTerm = '',
}: {
  isOpen: boolean;
  onClose: () => void;
  existingClients: { account: string }[];
  onImportSuccess: () => Promise<void>;
  preselectAccounts?: string[];
  initialSearchTerm?: string;
}) {
  const toast = useToast();
  const toastRef = useRef(toast);
  toastRef.current = toast;
  const packagesQuery = usePackagesQuery();
  const knownProfiles = useMemo(() => {
    if (!packagesQuery.data) return null;
    return new Set(packagesQuery.data.map((pkg) => pkg.profileName));
  }, [packagesQuery.data]);
  const knownProfilesRef = useRef(knownProfiles);
  knownProfilesRef.current = knownProfiles;

  const existingClientsRef = useRef(existingClients);
  existingClientsRef.current = existingClients;

  const preselectKey = useMemo(() => preselectAccounts.join('\0'), [preselectAccounts]);

  const [routerClients, setRouterClients] = useState<RouterClient[]>([]);
  const [selectedClients, setSelectedClients] = useState<Set<string>>(new Set());
  const [loadingRouterClients, setLoadingRouterClients] = useState(false);
  const [importing, setImporting] = useState(false);
  const [importSearchTerm, setImportSearchTerm] = useState('');
  const [hasFetched, setHasFetched] = useState(false);

  // Fetch router clients once per open + preselection context (not on every render)
  useEffect(() => {
    if (!isOpen) {
      setRouterClients([]);
      setSelectedClients(new Set());
      setImportSearchTerm('');
      setHasFetched(false);
      setLoadingRouterClients(false);
      return;
    }

    let cancelled = false;
    const accountsToPreselect = preselectKey ? preselectKey.split('\0') : [];
    const searchTerm = initialSearchTerm;
    const knownClients = existingClientsRef.current;

    const load = async () => {
      setLoadingRouterClients(true);
      setRouterClients([]);
      setSelectedClients(new Set());
      setImportSearchTerm('');
      setHasFetched(false);

      try {
        const response = await SyncService.testClients();
        if (cancelled) return;

        if (response.success && response.clients) {
          const clientsWithStatus = (response.clients as unknown[]).map((raw) => {
            const client = raw as { name?: unknown; profile?: unknown; disabled?: boolean };
            const name = asAccountText(client.name);
            const profile = asAccountText(client.profile);
            const invalidAccount = !name.trim();
            return {
              name,
              profile: profile || undefined,
              disabled: client.disabled,
              invalidAccount,
              alreadyExists: invalidAccount ? false : isExistingAccount(name, knownClients),
            };
          });

          const { selected, search } = buildPreselection(
            clientsWithStatus,
            accountsToPreselect,
            searchTerm,
            knownProfilesRef.current
          );

          setRouterClients(clientsWithStatus);
          setSelectedClients(selected);
          if (search) setImportSearchTerm(search);
          toastRef.current.success(`Found ${clientsWithStatus.length} clients on router`);
        } else {
          toastRef.current.error('Failed to fetch clients from router');
        }
      } catch (error: unknown) {
        if (cancelled) return;
        console.error('Error fetching router clients:', error);
        toastRef.current.error('Failed to connect to router');
      } finally {
        if (!cancelled) {
          setLoadingRouterClients(false);
          setHasFetched(true);
        }
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [isOpen, preselectKey, initialSearchTerm]);

  // Reconcile alreadyExists when parent refreshes client list — no network refetch
  useEffect(() => {
    if (!isOpen || !hasFetched) return;

    setRouterClients((prev) => {
      if (prev.length === 0) return prev;
      const updated = prev.map((client) => ({
        ...client,
        alreadyExists: isExistingAccount(client.name, existingClients),
      }));
      if (updated.every((c, i) => c.alreadyExists === prev[i].alreadyExists)) return prev;
      return updated;
    });

    setSelectedClients((prev) => {
      const next = new Set(
        [...prev].filter((name) => {
          const client = routerClients.find((c) => c.name === name);
          return client ? canSelect(client, knownProfiles) : !isExistingAccount(name, existingClients);
        })
      );
      return next.size === prev.size ? prev : next;
    });
  }, [existingClients, isOpen, hasFetched, knownProfiles, routerClients]);

  const handleClose = () => {
    onClose();
  };

  const handleSelectClient = (clientName: string) => {
    const newSelected = new Set(selectedClients);
    if (newSelected.has(clientName)) {
      newSelected.delete(clientName);
    } else {
      newSelected.add(clientName);
    }
    setSelectedClients(newSelected);
  };

  const handleSelectAll = () => {
    const availableClients = routerClients.filter((c) => canSelect(c, knownProfiles));
    if (selectedClients.size === availableClients.length) {
      setSelectedClients(new Set());
    } else {
      setSelectedClients(new Set(availableClients.map(c => c.name)));
    }
  };

  const handleImportSelected = async () => {
    if (selectedClients.size === 0) {
      toast.error('Please select at least one client to import');
      return;
    }

    setImporting(true);

    try {
      const clientNames = Array.from(selectedClients) as string[];
      const response = await SyncService.syncClients(clientNames) as SyncClientsResponse;

      if (!response.success) {
        toast.error('Import failed');
        return;
      }

      const imported = response.imported ?? 0;
      const skipped = response.skipped ?? 0;
      const failed = response.errors ?? 0;
      const missingPackage = (response.skippedDetails ?? []).some((detail) =>
        detail.reason.includes('not found')
      );

      if (imported === 0) {
        const reason = missingPackage && skipped > 0
          ? `${skipped} skipped because the package is not in Cortex.`
          : [
              skipped > 0 ? `${skipped} skipped.` : '',
              failed > 0 ? `${failed} failed.` : '',
            ].filter(Boolean).join(' ');
        toast.error(`Imported 0 clients.${reason ? ` ${reason}` : ''}`);
        return;
      }

      toast.success(
        `Successfully imported ${imported} client(s). ` +
        (skipped > 0 ? `${skipped} skipped. ` : '') +
        (failed > 0 ? `${failed} failed.` : '')
      );

      await onImportSuccess();
      handleClose();
    } catch (error: unknown) {
      console.error('Import error:', error);
      toast.error(extractApiError(error, 'Failed to import clients'));
    } finally {
      setImporting(false);
    }
  };

  const filteredRouterClients = routerClients.filter(client =>
    String(client.name).toLowerCase().includes(importSearchTerm.toLowerCase()) ||
    (client.profile && String(client.profile).toLowerCase().includes(importSearchTerm.toLowerCase()))
  );

  const availableToImport = routerClients.filter((c) => canSelect(c, knownProfiles)).length;
  const alreadyImported = routerClients.filter((c) => c.alreadyExists).length;
  const packageUnavailable = routerClients.filter(
    (c) => !c.invalidAccount && !c.alreadyExists && isPackageMissing(c.profile, knownProfiles)
  ).length;
  const invalidAccounts = routerClients.filter((c) => c.invalidAccount).length;

  const stickyThClass =
    'sticky top-0 z-10 bg-gray-50 dark:bg-slate-900 border-b border-gray-200 dark:border-slate-700';

  return (
    <Modal isOpen={isOpen} onClose={handleClose} size="lg" closeOnBackdrop={!importing}>
      <ModalHeader>
        <div>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-slate-100">Bulk Import Clients</h2>
          <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">
            Import clients from MikroTik router
          </p>
          {!loadingRouterClients && routerClients.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-2">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 dark:bg-purple-900/40 text-purple-800 dark:text-purple-300">
                {routerClients.length} on router
              </span>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 dark:bg-green-900/40 text-green-800 dark:text-green-300">
                {availableToImport} available
              </span>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-slate-300">
                {alreadyImported} already imported
              </span>
              {invalidAccounts > 0 && (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-slate-300">
                  {invalidAccounts} invalid account{invalidAccounts === 1 ? '' : 's'}
                </span>
              )}
              {packageUnavailable > 0 && (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-slate-300">
                  {packageUnavailable} package not imported
                </span>
              )}
            </div>
          )}
        </div>
      </ModalHeader>

      <ModalBody className="flex flex-col min-h-0 overflow-hidden py-4">
        {loadingRouterClients && (
          <div className="py-12">
            <LoadingSpinner text="Fetching clients from router..." variant="primary" />
          </div>
        )}

        {!loadingRouterClients && routerClients.length > 0 && (
          <div className="flex flex-col flex-1 min-h-0 gap-3">
            <div className="flex gap-3 shrink-0">
              <SearchInput
                value={importSearchTerm}
                onChange={(e) => setImportSearchTerm(e.target.value)}
                placeholder="Search clients..."
                debounceMs={0}
                className="flex-1"
              />
              <Button
                variant="outline"
                onClick={handleSelectAll}
                disabled={availableToImport === 0}
                className="text-purple-600 border-purple-300 hover:bg-purple-50"
              >
                {selectedClients.size === availableToImport && availableToImport > 0
                  ? 'Deselect All'
                  : 'Select All'
                }
              </Button>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 border border-gray-200 dark:border-slate-700 rounded-lg">
              <table className="w-full">
                <thead>
                  <tr>
                    <th className={`w-12 px-4 py-3 ${stickyThClass}`}></th>
                    <th className={`px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-slate-400 uppercase tracking-wider ${stickyThClass}`}>
                      Account
                    </th>
                    <th className={`px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-slate-400 uppercase tracking-wider ${stickyThClass}`}>
                      Profile
                    </th>
                    <th className={`px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-slate-400 uppercase tracking-wider ${stickyThClass}`}>
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white dark:bg-slate-800 divide-y divide-gray-200 dark:divide-slate-700">
                  {filteredRouterClients.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-4 py-8 text-center text-sm text-gray-500 dark:text-slate-400">
                        No clients found matching your search
                      </td>
                    </tr>
                  ) : (
                    filteredRouterClients.map((client, index) => {
                      const packageMissing = !client.invalidAccount && !client.alreadyExists && isPackageMissing(client.profile, knownProfiles);
                      const blocked = client.invalidAccount || client.alreadyExists || packageMissing;
                      return (
                      <tr
                        key={client.name || `invalid-${index}`}
                        className={`hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors ${
                          blocked ? 'opacity-50' : ''
                        }`}
                      >
                        <td className="px-4 py-3">
                          {!blocked && (
                            <input
                              type="checkbox"
                              checked={selectedClients.has(client.name)}
                              onChange={() => handleSelectClient(client.name)}
                              className="w-4 h-4 text-purple-600 border-gray-300 dark:border-slate-600 rounded focus:ring-2 focus:ring-purple-500"
                            />
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <div className="text-sm font-medium text-gray-900 dark:text-slate-100">
                            {client.invalidAccount ? '—' : client.name}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="text-sm text-gray-600 dark:text-slate-400">
                            {client.profile || 'N/A'}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          {client.invalidAccount ? (
                            <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-full bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-slate-400">
                              Invalid account
                            </span>
                          ) : client.alreadyExists ? (
                            <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-full bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-slate-400">
                              Already Imported
                            </span>
                          ) : packageMissing ? (
                            <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-full bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-slate-400">
                              Package not imported
                            </span>
                          ) : client.disabled ? (
                            <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-full bg-red-100 text-red-800">
                              <AlertCircle size={12} />
                              Disabled
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-full bg-green-100 text-green-800">
                              <CheckCircle size={12} />
                              Enabled
                            </span>
                          )}
                        </td>
                      </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {!loadingRouterClients && routerClients.length === 0 && hasFetched && (
          <div className="flex flex-col items-center justify-center py-12 space-y-3">
            <div className="w-16 h-16 bg-gray-100 dark:bg-slate-700 rounded-full flex items-center justify-center">
              <Upload className="w-8 h-8 text-gray-400 dark:text-slate-500" />
            </div>
            <p className="text-sm text-gray-600 dark:text-slate-400">No clients found on router</p>
          </div>
        )}
      </ModalBody>

      {!loadingRouterClients && routerClients.length > 0 && (
        <ModalFooter className="justify-between">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-4">
            <span className="text-sm font-medium text-gray-900 dark:text-slate-100">
              {selectedClients.size} client{selectedClients.size !== 1 ? 's' : ''} selected
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-800 dark:text-amber-300">
              <AlertCircle size={14} className="flex-shrink-0" />
              Imported clients start disabled for integrity
            </span>
          </div>
          <Button
            onClick={handleImportSelected}
            disabled={importing || selectedClients.size === 0}
            loading={importing}
            className="bg-purple-600 hover:bg-purple-700 focus:ring-purple-500 text-white"
          >
            {!importing && <Upload size={18} />}
            {importing ? 'Importing...' : 'Import Selected'}
          </Button>
        </ModalFooter>
      )}
    </Modal>
  );
}
