import { useState } from 'react';
import { Download } from 'lucide-react';
import { Button } from '../../../../components/ui/Button';
import useToast from '../../../../hooks/useToast';
import { Modal, ModalHeader, ModalBody, ModalFooter } from '../../../../components/ui/Modal';

const EXPORT_FIELD_CONFIG = [
  { key: 'account', label: 'Account', description: 'Mikrotik account ID' },
  { key: 'username', label: 'Username', description: 'Client username' },
  { key: 'phone', label: 'Phone', description: 'Contact number' },
  { key: 'location', label: 'Location', description: 'Client location' },
  { key: 'package', label: 'Package', description: 'Assigned package name' }
];

function getPackageDisplayName(pkg: { displayName?: string | null; profileName?: string | null } | null | undefined) {
  if (!pkg) return 'No Package';
  return pkg.displayName || pkg.profileName || 'Unknown Package';
}

export default function ExportModal({ isOpen, onClose, filteredClients }: { isOpen: boolean; onClose: () => void; filteredClients: Array<{ account: string; username: string | null; phone: string | null; location: string | null; package?: { displayName?: string | null; profileName?: string | null } | null }> }) {
  const toast = useToast();
  const [exportFields, setExportFields] = useState<Record<string, boolean>>({
    account: true,
    username: true,
    phone: true,
    location: true,
    package: true
  });

  const handleExportFieldToggle = (field: string) => {
    setExportFields(prev => ({
      ...prev,
      [field]: !prev[field]
    }));
  };

  const handleExport = () => {
    const selectedFields = Object.values(exportFields).filter(Boolean).length;
    if (selectedFields === 0) {
      toast.error('Please select at least one field to export');
      return;
    }

    try {
      const headers = [];
      if (exportFields.account) headers.push('Account');
      if (exportFields.username) headers.push('Username');
      if (exportFields.phone) headers.push('Phone');
      if (exportFields.location) headers.push('Location');
      if (exportFields.package) headers.push('Package');

      const rows = filteredClients.map((client) => {
        const row = [];
        if (exportFields.account) row.push(`"${client.account}"`);
        if (exportFields.username) row.push(`"${client.username || 'N/A'}"`);
        if (exportFields.phone) row.push(`"${client.phone || 'N/A'}"`);
        if (exportFields.location) row.push(`"${client.location || 'N/A'}"`);
        if (exportFields.package) row.push(`"${getPackageDisplayName(client.package)}"`);
        return row.join(',');
      });

      const csvContent = [headers.join(','), ...rows].join('\n');
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      
      link.setAttribute('href', url);
      link.setAttribute('download', `clients_export_${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = 'hidden';
      
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      toast.success(`Exported ${filteredClients.length} clients successfully`);
      onClose();
    } catch (error: unknown) {
      console.error('Export error:', error);
      toast.error('Failed to export clients');
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="sm">
      <ModalHeader>
        <div>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-slate-100">Export Clients</h2>
          <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">
            Select fields to include in export
          </p>
        </div>
      </ModalHeader>

      <ModalBody>
        <div className="space-y-4">
          <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm text-blue-800">
              Exporting {filteredClients.length} client{filteredClients.length !== 1 ? 's' : ''}
            </p>
          </div>

          <div className="space-y-3">
            <label className="text-sm font-medium text-gray-700 dark:text-slate-300">
              Select Fields to Export:
            </label>
            
            <div className="space-y-2">
              {EXPORT_FIELD_CONFIG.map(({ key, label, description }) => (
                <label key={key} className="flex items-center gap-3 p-3 border border-gray-200 dark:border-slate-700 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-700 cursor-pointer transition-colors">
                  <input
                    type="checkbox"
                    checked={exportFields[key]}
                    onChange={() => handleExportFieldToggle(key)}
                    className="w-4 h-4 text-blue-600 border-gray-300 dark:border-slate-600 rounded focus:ring-2 focus:ring-blue-500"
                  />
                  <div className="flex-1">
                    <div className="text-sm font-medium text-gray-900 dark:text-slate-100">{label}</div>
                    <div className="text-xs text-gray-500 dark:text-slate-400">{description}</div>
                  </div>
                </label>
              ))}
            </div>
          </div>
        </div>
      </ModalBody>

      <ModalFooter>
        <Button variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button variant="success" onClick={handleExport}>
          <Download size={18} />
          Export CSV
        </Button>
      </ModalFooter>
    </Modal>
  );
}
