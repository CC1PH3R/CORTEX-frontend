import { useCallback, useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { MessageCircle, X } from 'lucide-react';
import { Button, FormField, Textarea } from '@/components/ui';
import useToast from '@/hooks/useToast';
import FeedbackService from '@/services/feedback.service';
import { extractApiError } from '@/services/utils';
import type { FeedbackCategory } from '@/services/feedback.service';

type WidgetTheme = 'admin' | 'super';

interface FeedbackWidgetProps {
  theme?: WidgetTheme;
}

const CATEGORIES: { value: FeedbackCategory; label: string }[] = [
  { value: 'BUG', label: 'Bug' },
  { value: 'SUGGESTION', label: 'Suggestion' },
  { value: 'OTHER', label: 'Other' },
];

const MESSAGE_MIN = 10;
const MESSAGE_MAX = 2000;

export default function FeedbackWidget({ theme = 'admin' }: FeedbackWidgetProps) {
  const toast = useToast();
  const panelId = useId();
  const titleId = useId();
  const launcherRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const [open, setOpen] = useState(false);
  const [category, setCategory] = useState<FeedbackCategory>('BUG');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | undefined>();

  const close = useCallback(() => {
    setOpen(false);
    setError(undefined);
    requestAnimationFrame(() => launcherRef.current?.focus());
  }, []);

  useEffect(() => {
    if (!open) return;

    const textarea = panelRef.current?.querySelector('textarea');
    textarea?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        close();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, close]);

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (panelRef.current?.contains(target) || launcherRef.current?.contains(target)) {
        return;
      }
      close();
    };

    document.addEventListener('mousedown', onPointerDown);
    return () => document.removeEventListener('mousedown', onPointerDown);
  }, [open, close]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const trimmed = message.trim();
    if (trimmed.length < MESSAGE_MIN || trimmed.length > MESSAGE_MAX) {
      setError(`Please write between ${MESSAGE_MIN} and ${MESSAGE_MAX} characters.`);
      return;
    }

    setSubmitting(true);
    setError(undefined);
    try {
      await FeedbackService.submit({
        category,
        message: trimmed,
        pageUrl: window.location.href,
        userAgent: navigator.userAgent,
      });
      setMessage('');
      setCategory('BUG');
      close();
      toast.success('Thanks — your feedback was sent.');
    } catch (err: unknown) {
      setError(extractApiError(err, 'Could not send feedback. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  };

  const accent =
    theme === 'super'
      ? 'bg-super-600 hover:bg-super-700 focus:ring-super-500'
      : 'bg-admin-600 hover:bg-admin-700 focus:ring-admin-500';

  const selectedCategory =
    theme === 'super'
      ? 'bg-super-600 text-white border-super-600'
      : 'bg-admin-600 text-white border-admin-600';

  return (
    <div className="fixed bottom-6 right-6 z-40 flex flex-col items-end gap-3">
      {open && (
        <div
          ref={panelRef}
          id={panelId}
          role="dialog"
          aria-modal="false"
          aria-labelledby={titleId}
          className="w-[min(22.5rem,calc(100vw-2rem))] rounded-lg border border-gray-200 bg-white p-4 motion-reduce:transition-none dark:border-slate-600 dark:bg-slate-800"
        >
          <div className="mb-3 flex items-start justify-between gap-3">
            <h2 id={titleId} className="text-sm font-semibold text-gray-900 dark:text-slate-100">
              Send feedback
            </h2>
            <button
              type="button"
              onClick={close}
              className="rounded-md p-1 text-gray-400 hover:text-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-0 dark:text-slate-500 dark:hover:text-slate-300"
              aria-label="Close feedback"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            <FormField label="Type" required>
              <div className="grid grid-cols-3 gap-1" role="group" aria-label="Feedback type">
                {CATEGORIES.map((option) => {
                  const selected = category === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      aria-pressed={selected}
                      disabled={submitting}
                      onClick={() => setCategory(option.value)}
                      className={`rounded-md border px-2 py-1.5 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-offset-0 ${
                        selected
                          ? selectedCategory
                          : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                      }`}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </FormField>

            <FormField
              label="Message"
              required
              helperText="Describe what happened or what you would change."
              error={error}
            >
              <Textarea
                name="feedback-message"
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                rows={4}
                required
                disabled={submitting}
                hasError={Boolean(error)}
                maxLength={MESSAGE_MAX}
                placeholder="Keep it short and specific."
                className="dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
              />
            </FormField>

            <div className="flex justify-end gap-2">
              <Button type="button" variant="ghost" size="sm" onClick={close} disabled={submitting}>
                Cancel
              </Button>
              <Button type="submit" size="sm" loading={submitting}>
                Send
              </Button>
            </div>
          </form>
        </div>
      )}

      <button
        ref={launcherRef}
        type="button"
        onClick={() => (open ? close() : setOpen(true))}
        aria-label="Send feedback"
        aria-expanded={open}
        aria-controls={panelId}
        className={`flex h-12 w-12 items-center justify-center rounded-full text-white focus:outline-none focus:ring-2 focus:ring-offset-2 motion-reduce:transition-none ${accent}`}
      >
        {open ? <X className="h-5 w-5" /> : <MessageCircle className="h-5 w-5" />}
      </button>
    </div>
  );
}
