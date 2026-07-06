import { useState, useEffect, useRef, useMemo } from 'react';
import { Upload, AlertCircle, CheckCircle } from 'lucide-react';
import SyncService from '../../../../services/admin/sync.service';
import useToast from '../../../../hooks/useToast';
import { Button } from '../../../../components/ui/Button';
import { Modal, ModalHeader, ModalBody, ModalFooter } from '../../../../components/ui/Modal';
import SearchInput from '../../../../components/ui/SearchInput';
import LoadingSpinner from '../../../../components/ui/LoadingSpinner';
import { extractApiError } from '../../../../services/utils';
import { accountsMatch } from '../../../../utils/formatters';

type RouterClient = {
  name: string;
  profile?: string;
  alreadyExists?: boolean;
  disabled?: boolean;
};

function isExistingAccount(name: string, existingClients: { account: string }[]) {
  return existingClients.some((c) => accountsMatch(c.account, name));
}

function buildPreselection(
  clients: RouterClient[],
  accounts: string[],
  searchTerm: string
): { selected: Set<string>; search: string } {
  const toSelect = clients
    .filter((c) => !c.alreadyExists && accounts.some((a) => accountsMatch(c.name, a)))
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
          const clientsWithStatus = (response.clients as RouterClient[]).map((client) => ({
            ...client,
            alreadyExists: isExistingAccount(client.name, knownClients),
          }));

          const { selected, search } = buildPreselection(
            clientsWithStatus,
            accountsToPreselect,
            searchTerm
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
        [...prev].filter((name) => !isExistingAccount(name, existingClients))
      );
      return next.size === prev.size ? prev : next;
    });
  }, [existingClients, isOpen, hasFetched]);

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
    const availableClients = routerClients.filter(c => !c.alreadyExists);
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
      const response = await SyncService.syncClients(clientNames);

      if (response.success) {
        toast.success(
          `Successfully imported ${response.imported} client(s). ` +
          (response.skipped > 0 ? `${response.skipped} skipped. ` : '') +
          (response.errors > 0 ? `${response.errors} failed.` : '')
        );

        await onImportSuccess();
        handleClose();
      } else {
        toast.error('Import failed');
      }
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

  const availableToImport = routerClients.filter(c => !c.alreadyExists).length;

  return (
    <Modal isOpen={isOpen} onClose={handleClose} size="lg" closeOnBackdrop={!importing}>
      <ModalHeader>
        <div>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-slate-100">Bulk Import Clients</h2>
          <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">
            Import clients from MikroTik router
          </p>
        </div>
      </ModalHeader>

      <ModalBody>
        <div className="space-y-4">
          {loadingRouterClients && (
            <div className="py-12">
              <LoadingSpinner text="Fetching clients from router..." variant="primary" />
            </div>
          )}

          {!loadingRouterClients && routerClients.length > 0 && (
            <>
              <div className="p-4 bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-700 rounded-lg">
                <div className="flex items-start gap-3">
                  <Upload className="w-5 h-5 text-purple-600 dark:text-purple-400 flex-shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-purple-900 dark:text-purple-300">
                      Found {routerClients.length} client{routerClients.length !== 1 ? 's' : ''} on router
                    </p>
                    <p className="text-xs text-purple-700 dark:text-purple-400 mt-1">
                      {availableToImport} available to import • {routerClients.length - availableToImport} already in database
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700 rounded-lg">
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-amber-900 dark:text-amber-300">
                      All imported clients will be disabled
                    </p>
                    <p className="text-xs text-amber-700 dark:text-amber-400 mt-1">
                      Imported clients are disabled by default to ensure subscription integrity. 
                      They will be automatically enabled when a payment is received and subscription is created.
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex gap-3">
                <SearchInput
                  value={importSearchTerm}
                  onChange={(e) => setImportSearchTerm(e.target.value)}
                  placeholder="Search clients..."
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

              <div className="bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 border border-gray-200 dark:border-slate-700 rounded-lg overflow-hidden">
                <div className="max-h-96 overflow-y-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50 dark:bg-slate-900/50 border-b border-gray-200 dark:border-slate-700 sticky top-0">
                      <tr>
                        <th className="w-12 px-4 py-3"></th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-slate-400 uppercase tracking-wider">
                          Account
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-slate-400 uppercase tracking-wider">
                          Profile
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-slate-400 uppercase tracking-wider">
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
                        filteredRouterClients.map((client) => (
                          <tr 
                            key={client.name} 
                            className={`hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors ${
                              client.alreadyExists ? 'opacity-50' : ''
                            }`}
                          >
                            <td className="px-4 py-3">
                              {!client.alreadyExists && (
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
                                {client.name}
                              </div>
                            </td>
                            <td className="px-4 py-3">
                              <div className="text-sm text-gray-600 dark:text-slate-400">
                                {client.profile || 'N/A'}
                              </div>
                            </td>
                            <td className="px-4 py-3">
                              {client.alreadyExists ? (
                                <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-full bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-slate-400">
                                  Already Imported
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
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {!loadingRouterClients && routerClients.length === 0 && hasFetched && (
            <div className="flex flex-col items-center justify-center py-12 space-y-3">
              <div className="w-16 h-16 bg-gray-100 dark:bg-slate-700 rounded-full flex items-center justify-center">
                <Upload className="w-8 h-8 text-gray-400 dark:text-slate-500" />
              </div>
              <p className="text-sm text-gray-600 dark:text-slate-400">No clients found on router</p>
            </div>
          )}
        </div>
      </ModalBody>

      {!loadingRouterClients && routerClients.length > 0 && (
        <ModalFooter className="justify-between">
          <div className="text-sm text-gray-600 dark:text-slate-400">
            {selectedClients.size} client{selectedClients.size !== 1 ? 's' : ''} selected
          </div>
          <div className="flex gap-3">
            <Button variant="outline" onClick={handleClose} disabled={importing}>
              Cancel
            </Button>
            <Button
              onClick={handleImportSelected}
              disabled={importing || selectedClients.size === 0}
              loading={importing}
              className="bg-purple-600 hover:bg-purple-700 focus:ring-purple-500 text-white"
            >
              {!importing && <Upload size={18} />}
              {importing ? 'Importing...' : 'Import Selected'}
            </Button>
          </div>
        </ModalFooter>
      )}
    </Modal>
  );
}
