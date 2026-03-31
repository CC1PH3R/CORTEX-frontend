import { useState } from 'react';
import { Search, Filter, X } from 'lucide-react';
import { Card } from '../../../../components/ui/Card';
import Button from '../../../../components/ui/Button/Button';
import { Badge } from '../../../../components/ui/Badge';
import { FormField, Input, Select } from '../../../../components/ui/Form';

const AuditLogFilters = ({ filters, onFilterChange, loading }: { filters: { tenantId: string; eventType: string; success: string; search: string }; onFilterChange: (filters: Record<string, string>) => void; loading?: boolean }) => {
  const [localFilters, setLocalFilters] = useState(filters);
  const [showFilters, setShowFilters] = useState(true);

  // Event type options
  const eventTypes = [
    { value: '', label: 'All Events' },
    { value: 'LOGIN_SUCCESS', label: 'Login Success' },
    { value: 'LOGIN_FAILED', label: 'Login Failed' },
    { value: 'LOGOUT', label: 'Logout' },
    { value: 'TENANT_CREATED', label: 'Tenant Created' },
    { value: 'TENANT_UPDATED', label: 'Tenant Updated' },
    { value: 'TENANT_DELETED', label: 'Tenant Deleted' },
    { value: 'USER_CREATED', label: 'User Created' },
    { value: 'USER_UPDATED', label: 'User Updated' },
    { value: 'USER_DELETED', label: 'User Deleted' },
    { value: 'CREDENTIALS_UPDATED', label: 'Credentials Updated' },
    { value: 'SYSTEM_ACCESS', label: 'System Access' }
  ];

  const successOptions = [
    { value: '', label: 'All Results' },
    { value: 'true', label: 'Successful Only' },
    { value: 'false', label: 'Failed Only' }
  ];

  const handleInputChange = (field: string, value: string | number) => {
    setLocalFilters((prev) => ({ ...prev, [field]: value }));
  };

  const handleApplyFilters = () => {
    onFilterChange(localFilters);
  };

  const handleClearFilters = () => {
    const clearedFilters = {
      tenantId: '',
      eventType: '',
      success: '',
      search: ''
    };
    setLocalFilters(clearedFilters);
    onFilterChange(clearedFilters);
  };

  const hasActiveFilters = Object.values(localFilters).some(value => value !== '');

  return (
    <Card>
      {/* Filter Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-slate-700">
        <div className="flex items-center gap-2">
          <Filter size={18} className="text-gray-600 dark:text-slate-400" />
          <h3 className="font-semibold text-gray-900 dark:text-slate-100">Filters</h3>
          {hasActiveFilters && (
            <Badge variant="success">Active</Badge>
          )}
        </div>
        <Button variant="ghost" size="xs" onClick={() => setShowFilters(!showFilters)}>
          {showFilters ? 'Hide' : 'Show'}
        </Button>
      </div>

      {/* Filter Content */}
      {showFilters && (
        <div className="p-4 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Search */}
            <FormField label="Search">
              <div className="relative">
                <Search size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-slate-500" />
                <Input
                  type="text"
                  value={localFilters.search}
                  onChange={(e) => handleInputChange('search', e.target.value)}
                  placeholder="Email, IP address..."
                  className="pl-9"
                />
              </div>
            </FormField>

            {/* Event Type */}
            <FormField label="Event Type">
              <Select
                value={localFilters.eventType}
                onChange={(e) => handleInputChange('eventType', e.target.value)}
                options={eventTypes}
              />
            </FormField>

            {/* Success Status */}
            <FormField label="Result">
              <Select
                value={localFilters.success}
                onChange={(e) => handleInputChange('success', e.target.value)}
                options={successOptions}
              />
            </FormField>

            {/* Tenant ID */}
            <FormField label="Tenant ID">
              <Input
                type="text"
                value={localFilters.tenantId}
                onChange={(e) => handleInputChange('tenantId', e.target.value)}
                placeholder="Filter by tenant..."
              />
            </FormField>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-3 pt-2">
            <Button
              variant="primary"
              icon={<Filter size={16} />}
              onClick={handleApplyFilters}
              loading={loading}
            >
              Apply Filters
            </Button>
            {hasActiveFilters && (
              <Button
                variant="ghost"
                icon={<X size={16} />}
                onClick={handleClearFilters}
              >
                Clear All
              </Button>
            )}
          </div>
        </div>
      )}
    </Card>
  );
};

export default AuditLogFilters;
