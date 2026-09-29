import { useState } from 'react';
import { ArrowLeft, ArrowRight, Send, CheckCircle, Users, MessageSquare, Eye, AlertTriangle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import RecipientSelector from './components/RecipientSelector';
import MessageComposer from './components/MessageComposer';
import BulkSMSService from '@/services/admin/bulkSms.service';
import useToast from '@/hooks/useToast';
import { Button, FormField, LoadingSpinner, PageHeader } from '@/components/ui';
import { formatCurrency } from '@/utils';
import type { SMSTemplate } from '@/types/models';
import { useSmsCampaignQuery, useSmsCapabilityQuery } from '@/hooks/queries/useSms';

type CampaignSummary = {
  id: number;
  name: string;
  totalRecipients: number;
  estimatedCost: number;
  status?: string;
};

type PreviewData = {
  recipientCount: number;
  estimatedCost: number;
};

const STEPS = [
  { id: 1, name: 'Select Recipients', icon: Users },
  { id: 2, name: 'Compose Message', icon: MessageSquare },
  { id: 3, name: 'Review & Send', icon: Eye }
];

export default function BulkSMS() {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [sending, setSending] = useState(false);
  const [campaignCreated, setCampaignCreated] = useState<CampaignSummary | null>(null);
  const campaignQuery = useSmsCampaignQuery(campaignCreated?.id ?? null);

  // Step 1: Recipients
  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  // Step 2: Message
  const [campaignName, setCampaignName] = useState('');
  const [message, setMessage] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState<number | null>(null);

  // Step 3: Preview data
  const [preview, setPreview] = useState<PreviewData | null>(null);
  const [loadingPreview, setLoadingPreview] = useState(false);
  const toast = useToast();
  const capabilityQuery = useSmsCapabilityQuery();
  const smsState = capabilityQuery.data;
  const smsClosed = smsState != null && smsState !== 'ready';

  const canProceedToStep2 = selectedIds.length > 0;
  const canProceedToStep3 = message.trim().length > 0 && campaignName.trim().length > 0;

  const handleNext = async () => {
    if (currentStep === 1 && !canProceedToStep2) {
      toast.error('Please select at least one recipient');
      return;
    }

    if (currentStep === 2 && !canProceedToStep3) {
      toast.error('Please provide campaign name and message');
      return;
    }

    if (currentStep === 2) {
      // Load preview before showing step 3
      await loadPreview();
    }

    setCurrentStep(prev => prev + 1);
  };

  const handleBack = () => {
    setCurrentStep(prev => prev - 1);
  };

  const loadPreview = async () => {
    try {
      setLoadingPreview(true);
      const response = await BulkSMSService.previewBulkSMS({
        recipientIds: selectedIds
      });
      setPreview((response.data as PreviewData) || null);
    } catch (error: unknown) {
      console.error('Error loading preview:', error);
      toast.error('Failed to load preview');
    } finally {
      setLoadingPreview(false);
    }
  };

  const handleSend = async () => {
    if (smsClosed) return;

    // Confirmation for large batches
    if (selectedIds.length > 100) {
      const confirmed = window.confirm(
        `You are about to send ${selectedIds.length} SMS messages. ` +
        `Estimated cost: ${formatCurrency(preview?.estimatedCost ?? selectedIds.length, 'KSH')}. ` +
        `Do you want to proceed?`
      );
      if (!confirmed) return;
    }

    try {
      setSending(true);
      
      const response = await BulkSMSService.sendBulkSMS({
        name: campaignName,
        templateId: selectedTemplate ?? undefined,
        message,
        recipientIds: selectedIds
      });

      toast.success(`Bulk SMS campaign queued! Sending to ${response.data.campaign.totalRecipients} recipients.`);
      setCampaignCreated(response.data.campaign as CampaignSummary);
      setSending(false);
    } catch (error) {
      console.error('Error sending bulk SMS:', error);
      const apiError = error as { response?: { data?: { error?: string } } };
      toast.error(apiError.response?.data?.error || 'Failed to send bulk SMS');
      setSending(false);
    }
  };

  if (campaignCreated) {
    const live = campaignQuery.data;
    const status = live?.status ?? campaignCreated.status ?? 'PENDING';
    const sentCount = live?.sentCount ?? 0;
    const failedCount = live?.failedCount ?? 0;
    const progress = live?.progress ?? Math.round(
      ((sentCount + failedCount) / Math.max(campaignCreated.totalRecipients, 1)) * 100
    );
    const done = status === 'COMPLETED' || status === 'FAILED';

    return (
      <div className="flex items-center justify-center">
        <div className="max-w-md w-full bg-white dark:bg-slate-800 rounded-lg shadow-lg p-8 text-center">
          <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle size={32} className="text-green-600 dark:text-green-400" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-slate-100 mb-2">
            {done ? (status === 'FAILED' ? 'Campaign Failed' : 'Campaign Complete') : 'Campaign In Progress'}
          </h2>
          <p className="text-gray-600 dark:text-slate-400 mb-6">
            Your bulk SMS campaign &quot;{campaignCreated.name}&quot;{' '}
            {done ? 'has finished.' : 'is sending now — progress updates live.'}
          </p>
          <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4 mb-6 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600 dark:text-slate-400">Recipients:</span>
              <span className="font-semibold text-gray-900 dark:text-slate-100">{campaignCreated.totalRecipients}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600 dark:text-slate-400">Sent:</span>
              <span className="font-semibold text-green-700 dark:text-green-400">{sentCount}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600 dark:text-slate-400">Failed:</span>
              <span className="font-semibold text-red-700 dark:text-red-400">{failedCount}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600 dark:text-slate-400">Progress:</span>
              <span className="font-semibold text-gray-900 dark:text-slate-100">{progress}%</span>
            </div>
            {campaignCreated.estimatedCost != null && (
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600 dark:text-slate-400">Estimated Cost:</span>
                <span className="font-semibold text-gray-900 dark:text-slate-100">
                  {formatCurrency(campaignCreated.estimatedCost, 'KSH')}
                </span>
              </div>
            )}
          </div>
          <Button
            variant="primary"
            className="w-full"
            onClick={() => navigate('/sms')}
          >
            View SMS History
          </Button>
        </div>
      </div>
    );
  }

  const smsClosedNote = smsState === 'exhausted'
    ? 'SMS is paused until the Africa\'s Talking balance is topped up. Confirm on the SMS page after you pay.'
    : 'SMS is not set up for this network.';

  return (
    <div className="space-y-6">
        {smsClosed && (
          <div className="rounded-lg border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-900/20 p-4 text-sm text-amber-900 dark:text-amber-100">
            {smsClosedNote}
          </div>
        )}
        {/* Header */}
        <div>
          <button
            onClick={() => navigate('/sms')}
            className="flex items-center gap-2 text-gray-600 dark:text-slate-400 hover:text-gray-900 mb-4"
          >
            <ArrowLeft size={20} />
            <span>Back to SMS History</span>
          </button>
          <PageHeader
            title="Send Bulk SMS"
            subtitle="Select recipients, compose your message, and send"
            color="blue"
            icon={<Send size={20} />}
          />
        </div>

        {/* Progress Steps */}
        <div className="bg-white dark:bg-slate-800 rounded-lg shadow-sm border border-gray-200 dark:border-slate-700 p-6">
          <div className="flex items-center justify-between">
            {STEPS.map((step, index) => (
              <div key={step.id} className="flex items-center flex-1">
                <div className="flex items-center gap-3 flex-1">
                  <div className={`
                    w-10 h-10 rounded-full flex items-center justify-center font-semibold
                    ${currentStep >= step.id 
                      ? 'bg-blue-600 text-white' 
                      : 'bg-gray-200 dark:bg-slate-600 text-gray-500 dark:text-slate-400'
                    }
                  `}>
                    {currentStep > step.id ? (
                      <CheckCircle size={20} />
                    ) : (
                      <step.icon size={20} />
                    )}
                  </div>
                  <div>
                    <p className={`text-sm font-medium ${
                      currentStep >= step.id ? 'text-gray-900 dark:text-slate-100' : 'text-gray-500 dark:text-slate-400'
                    }`}>
                      {step.name}
                    </p>
                  </div>
                </div>
                {index < STEPS.length - 1 && (
                  <div className={`h-0.5 flex-1 mx-4 ${
                    currentStep > step.id ? 'bg-blue-600' : 'bg-gray-200 dark:bg-slate-600'
                  }`} />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Step Content */}
        <div className="bg-white dark:bg-slate-800 rounded-lg shadow-sm border border-gray-200 dark:border-slate-700 p-6">
          {currentStep === 1 && (
            <div>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-slate-100 mb-4">Select Recipients</h2>
              <RecipientSelector
                selectedIds={selectedIds}
                onSelectionChange={setSelectedIds}
              />
            </div>
          )}

          {currentStep === 2 && (
            <div>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-slate-100 mb-4">Compose Message</h2>
              
              {/* Campaign Name */}
              <FormField label="Campaign Name" required className="mb-6">
                <input
                  type="text"
                  value={campaignName}
                  onChange={(e) => setCampaignName(e.target.value)}
                  placeholder="e.g., January Network Maintenance Notice"
                  className="bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 w-full px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                />
              </FormField>

              <MessageComposer
                message={message}
                onMessageChange={setMessage}
                selectedTemplate={selectedTemplate}
                onTemplateChange={setSelectedTemplate}
              />
            </div>
          )}

          {currentStep === 3 && (
            <div>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-slate-100 mb-4">Review & Confirm</h2>
              
              {loadingPreview ? (
                <div className="flex items-center justify-center py-12">
                  <LoadingSpinner text="Preparing preview..." />
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Campaign Summary */}
                  <div className="bg-gray-50 dark:bg-slate-900/50 border border-gray-200 dark:border-slate-700 rounded-lg p-4">
                    <h3 className="font-medium text-gray-900 dark:text-slate-100 mb-3">Campaign Details</h3>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600 dark:text-slate-400">Name:</span>
                        <span className="text-sm font-medium text-gray-900 dark:text-slate-100">{campaignName}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600 dark:text-slate-400">Recipients:</span>
                        <span className="text-sm font-medium text-gray-900 dark:text-slate-100">{preview?.recipientCount || selectedIds.length}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600 dark:text-slate-400">Message Length:</span>
                        <span className="text-sm font-medium text-gray-900 dark:text-slate-100">{message.length} characters</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600 dark:text-slate-400">Estimated Cost:</span>
                        <span className="text-sm font-medium text-green-600">
                          {formatCurrency(preview?.estimatedCost ?? selectedIds.length, 'KSH')}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Message Preview */}
                  <div className="bg-gray-50 dark:bg-slate-900/50 border border-gray-200 dark:border-slate-700 rounded-lg p-4">
                    <h3 className="font-medium text-gray-900 dark:text-slate-100 mb-2">Message Preview</h3>
                    <div className="bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-600 rounded-lg p-3 text-sm text-gray-700 dark:text-slate-300 whitespace-pre-wrap">
                      {message}
                    </div>
                  </div>

                  {/* Warning for large batches */}
                  {selectedIds.length > 100 && (
                    <div className="flex items-start gap-3 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg p-4">
                      <AlertTriangle size={20} className="text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="font-medium text-amber-900 dark:text-amber-300 mb-1">Large Batch Warning</p>
                        <p className="text-sm text-amber-700 dark:text-amber-400">
                          You are sending to {selectedIds.length} recipients. This will cost approximately {formatCurrency(preview?.estimatedCost ?? selectedIds.length, 'KSH')}.
                          Please confirm before proceeding.
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Navigation Buttons */}
        <div className="flex items-center justify-between">
          <Button
            variant="outline"
            size="lg"
            onClick={handleBack}
            disabled={currentStep === 1}
          >
            <ArrowLeft size={18} />
            Back
          </Button>

          {currentStep < 3 ? (
            <Button
              size="lg"
              onClick={handleNext}
              disabled={(currentStep === 1 && !canProceedToStep2) || (currentStep === 2 && !canProceedToStep3)}
            >
              Next
              <ArrowRight size={18} />
            </Button>
          ) : (
            <Button
              variant="success"
              size="lg"
              onClick={handleSend}
              disabled={loadingPreview || smsClosed}
              loading={sending}
            >
              {!sending && <Send size={18} />}
              {sending ? 'Sending...' : 'Send SMS'}
            </Button>
          )}
        </div>
    </div>
  );
}
