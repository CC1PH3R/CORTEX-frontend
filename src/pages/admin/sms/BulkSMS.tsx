import { useState } from 'react';
import { ArrowLeft, ArrowRight, Send, CheckCircle, Users, MessageSquare, Eye, AlertTriangle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import RecipientSelector from './components/RecipientSelector';
import MessageComposer from './components/MessageComposer';
import BulkSMSService from '../../../services/admin/bulkSms.service';
import useToast from '../../../hooks/useToast';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import { Button } from '../../../components/ui/Button';
import { FormField } from '../../../components/ui/Form';
import PageHeader from '../../../components/ui/PageHeader';
import type { SMSTemplate } from '../../../types/models';

type CampaignSummary = {
  name: string;
  totalRecipients: number;
  estimatedCost: number;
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
    // Confirmation for large batches
    if (selectedIds.length > 100) {
      const confirmed = window.confirm(
        `You are about to send ${selectedIds.length} SMS messages. ` +
        `Estimated cost: KES ${preview?.estimatedCost || selectedIds.length}. ` +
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
      
      // Navigate to SMS history after a delay
      setTimeout(() => {
        navigate('/sms');
      }, 3000);

    } catch (error) {
      console.error('Error sending bulk SMS:', error);
      const apiError = error as { response?: { data?: { error?: string } } };
      toast.error(apiError.response?.data?.error || 'Failed to send bulk SMS');
      setSending(false);
    }
  };

  if (campaignCreated) {
    return (
      <div className="space-y-6 p-6 flex items-center justify-center">
        <div className="max-w-md w-full bg-white dark:bg-slate-800 rounded-lg shadow-lg p-8 text-center">
          <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle size={32} className="text-green-600 dark:text-green-400" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-slate-100 mb-2">Campaign Queued!</h2>
          <p className="text-gray-600 dark:text-slate-400 mb-6">
            Your bulk SMS campaign "{campaignCreated.name}" has been queued successfully.
            {campaignCreated.totalRecipients} messages will be sent.
          </p>
          <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4 mb-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-600 dark:text-slate-400">Recipients:</span>
              <span className="font-semibold text-gray-900 dark:text-slate-100">{campaignCreated.totalRecipients}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600 dark:text-slate-400">Estimated Cost:</span>
              <span className="font-semibold text-gray-900 dark:text-slate-100">KES {campaignCreated.estimatedCost}</span>
            </div>
          </div>
          <button
            onClick={() => navigate('/sms')}
            className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
          >
            View SMS History
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900/50 p-6">
      <div className="max-w-9xl mx-auto">
        {/* Header */}
        <div className="mb-6">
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
        <div className="bg-white dark:bg-slate-800 rounded-lg shadow-sm border border-gray-200 dark:border-slate-700 p-6 mb-6">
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
        <div className="bg-white dark:bg-slate-800 rounded-lg shadow-sm border border-gray-200 dark:border-slate-700 p-6 mb-6">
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
                          KES {preview?.estimatedCost || selectedIds.length}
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
                          You are sending to {selectedIds.length} recipients. This will cost approximately KES {preview?.estimatedCost || selectedIds.length}.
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
              disabled={loadingPreview}
              loading={sending}
            >
              {!sending && <Send size={18} />}
              {sending ? 'Sending...' : 'Send SMS'}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
