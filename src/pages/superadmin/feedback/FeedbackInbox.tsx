import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { AlertCircle, MessageCircle } from 'lucide-react';
import PageHeader from '@/components/ui/PageHeader';
import { Badge, Button, Card, EmptyState, LoadingSpinner, Pagination } from '@/components/ui';
import { Modal, ModalBody, ModalHeader } from '@/components/ui/Modal';
import { DataTable, type DataTableColumn } from '@/components/tables';
import FeedbackService from '@/services/feedback.service';
import { queryKeys } from '@/hooks/queries/queryKeys';
import { formatDate } from '@/utils';
import type { FeedbackCategory, FeedbackItem } from '@/services/feedback.service';
import type { BadgeVariant } from '@/components/ui';

const CATEGORY_FILTERS: { value: FeedbackCategory | 'ALL'; label: string }[] = [
  { value: 'ALL', label: 'All' },
  { value: 'BUG', label: 'Bugs' },
  { value: 'SUGGESTION', label: 'Suggestions' },
  { value: 'OTHER', label: 'Other' },
];

const CATEGORY_VARIANT: Record<FeedbackCategory, BadgeVariant> = {
  BUG: 'danger',
  SUGGESTION: 'info',
  OTHER: 'secondary',
};

const CATEGORY_LABEL: Record<FeedbackCategory, string> = {
  BUG: 'Bug',
  SUGGESTION: 'Suggestion',
  OTHER: 'Other',
};

function truncate(text: string, max = 80): string {
  if (text.length <= max) return text;
  return `${text.slice(0, max).trimEnd()}…`;
}

export default function FeedbackInbox() {
  const [page, setPage] = useState(1);
  const [category, setCategory] = useState<FeedbackCategory | 'ALL'>('ALL');
  const [selected, setSelected] = useState<FeedbackItem | null>(null);
  const limit = 50;

  const listQuery = useQuery({
    queryKey: queryKeys.feedback.list({ page, limit, category }),
    queryFn: () =>
      FeedbackService.list({
        page,
        limit,
        category: category === 'ALL' ? undefined : category,
      }),
  });

  const items = listQuery.data?.data ?? [];
  const pagination = listQuery.data?.pagination ?? { page, limit, total: 0, pages: 0 };

  const columns: DataTableColumn<FeedbackItem>[] = [
    {
      key: 'createdAt',
      label: 'Received',
      className: 'whitespace-nowrap',
      render: (row) => formatDate(row.createdAt, 'timestamp'),
    },
    {
      key: 'category',
      label: 'Type',
      render: (row) => (
        <Badge variant={CATEGORY_VARIANT[row.category]}>{CATEGORY_LABEL[row.category]}</Badge>
      ),
    },
    {
      key: 'tenant.displayName',
      label: 'Tenant',
      render: (row) => row.tenant?.displayName || '—',
    },
    {
      key: 'user.email',
      label: 'From',
      render: (row) => (
        <>
          <div className="text-sm font-medium text-gray-900 dark:text-slate-100">
            {row.user?.username || 'Unknown'}
          </div>
          <div className="text-xs text-gray-500 dark:text-slate-400">{row.user?.email}</div>
        </>
      ),
    },
    {
      key: 'message',
      label: 'Message',
      render: (row) => (
        <span className="text-sm text-gray-700 dark:text-slate-300">{truncate(row.message)}</span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Feedback"
        subtitle="Bugs and suggestions from tenant admins"
        color="emerald"
        icon={<MessageCircle size={20} />}
      />

      <div className="flex flex-wrap gap-2">
        {CATEGORY_FILTERS.map((option) => {
          const selectedFilter = category === option.value;
          return (
            <Button
              key={option.value}
              type="button"
              size="sm"
              variant={selectedFilter ? 'primary' : 'outline'}
              onClick={() => {
                setCategory(option.value);
                setPage(1);
              }}
            >
              {option.label}
            </Button>
          );
        })}
      </div>

      {listQuery.isLoading && items.length === 0 ? (
        <div className="flex items-center justify-center py-12">
          <LoadingSpinner size="lg" text="Loading feedback..." />
        </div>
      ) : listQuery.isError ? (
        <EmptyState
          icon={<AlertCircle size={48} />}
          title="Failed to load feedback"
          description="Couldn't fetch submissions. Try again."
          action={
            <Button variant="outline" size="sm" onClick={() => void listQuery.refetch()}>
              Try again
            </Button>
          }
        />
      ) : items.length === 0 ? (
        <EmptyState
          icon={<MessageCircle size={48} />}
          title="No feedback yet"
          description="When tenant admins send a bug or suggestion, it will show up here."
        />
      ) : (
        <>
          <Card className="overflow-hidden">
            <DataTable
              columns={columns}
              data={items}
              loading={listQuery.isFetching}
              pageSize={limit}
              onRowClick={setSelected}
              getRowKey={(row) => row.id}
            />
          </Card>

          {pagination.pages > 1 && (
            <Pagination
              currentPage={pagination.page}
              totalPages={pagination.pages}
              totalItems={pagination.total}
              itemsPerPage={pagination.limit}
              onPageChange={(nextPage) => {
                setPage(nextPage);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          )}
        </>
      )}

      <Modal isOpen={Boolean(selected)} onClose={() => setSelected(null)} size="md">
        {selected && (
          <>
            <ModalHeader>
              <div>
                <h2 className="text-lg font-semibold text-gray-900 dark:text-slate-100">
                  {CATEGORY_LABEL[selected.category]}
                </h2>
                <p className="text-sm text-gray-500 dark:text-slate-400">
                  {formatDate(selected.createdAt, 'full')}
                </p>
              </div>
            </ModalHeader>
            <ModalBody>
              <dl className="space-y-4 text-sm">
                <div>
                  <dt className="font-medium text-gray-500 dark:text-slate-400">From</dt>
                  <dd className="mt-1 text-gray-900 dark:text-slate-100">
                    {selected.user?.username} ({selected.user?.email})
                    {selected.tenant?.displayName ? ` · ${selected.tenant.displayName}` : ''}
                  </dd>
                </div>
                <div>
                  <dt className="font-medium text-gray-500 dark:text-slate-400">Message</dt>
                  <dd className="mt-1 whitespace-pre-wrap text-gray-900 dark:text-slate-100">
                    {selected.message}
                  </dd>
                </div>
                {selected.pageUrl && (
                  <div>
                    <dt className="font-medium text-gray-500 dark:text-slate-400">Page</dt>
                    <dd className="mt-1 break-all text-gray-900 dark:text-slate-100">
                      {selected.pageUrl}
                    </dd>
                  </div>
                )}
              </dl>
            </ModalBody>
          </>
        )}
      </Modal>
    </div>
  );
}
