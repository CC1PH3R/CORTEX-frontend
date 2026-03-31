import { useState, useEffect, useRef } from 'react';
import { MessageSquare, Sparkles, Type, AlertCircle } from 'lucide-react';
import BulkSMSService from '../../../../services/admin/bulkSms.service';
import useToast from '../../../../hooks/useToast';
import { FormField } from '../../../../components/ui/Form';
import type { SMSTemplate } from '../../../../types/models';

export default function MessageComposer({ 
  message, 
  onMessageChange, 
  selectedTemplate, 
  onTemplateChange 
}: {
  message: string;
  onMessageChange: (v: string) => void;
  selectedTemplate: number | null;
  onTemplateChange: (id: number | null) => void;
}) {
  const toast = useToast();
  const [templates, setTemplates] = useState<SMSTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [showVariableHelp, setShowVariableHelp] = useState(false);

  const AVAILABLE_VARIABLES = [
    { key: '{name}', description: 'Recipient name or username' },
    { key: '{account}', description: 'Client account number' },
    { key: '{package}', description: 'Package name' },
    { key: '{amount}', description: 'Package price/amount' },
    { key: '{date}', description: 'Subscription end date' },
    { key: '{balance}', description: 'Credit balance' }
  ];

  useEffect(() => {
    fetchTemplates();
  }, []);

  const fetchTemplates = async () => {
    try {
      setLoading(true);
      const response = await BulkSMSService.getTemplates();
      setTemplates((response.data as SMSTemplate[]) || []);
    } catch (error: unknown) {
      console.error('Error fetching templates:', error);
      toast.error('Failed to load templates');
    } finally {
      setLoading(false);
    }
  };

  const handleTemplateSelect = (templateId: string) => {
    const template = templates.find(t => t.id === parseInt(templateId));
    if (template) {
      onTemplateChange(template.id);
      onMessageChange(template.message);
    } else {
      onTemplateChange(null);
    }
  };

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const insertVariable = (variable: string) => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const newMessage = message.substring(0, start) + variable + message.substring(end);
    onMessageChange(newMessage);
    
    // Set cursor position after inserted variable
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + variable.length, start + variable.length);
    }, 0);
  };

  const messageLength = message.length;
  const MAX_SMS_LENGTH = 160;
  const smsCount = Math.ceil(messageLength / MAX_SMS_LENGTH) || 1;

  return (
    <div className="space-y-4">
      {/* Template Selector */}
      <FormField label="Choose Template" helperText="Optional — select a pre-written message or write a custom one">
        {loading ? (
          <div className="h-10 bg-gray-100 dark:bg-slate-700 animate-pulse rounded-lg"></div>
        ) : (
          <select
            value={selectedTemplate || ''}
            onChange={(e) => handleTemplateSelect(e.target.value)}
            className="bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 w-full px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
          >
            <option value="">Custom Message</option>
            <optgroup label="Default Templates">
              {templates.filter(t => t.isDefault).map(template => (
                <option key={template.id} value={template.id}>
                  {template.name}
                </option>
              ))}
            </optgroup>
            {templates.filter(t => !t.isDefault).length > 0 && (
              <optgroup label="Custom Templates">
                {templates.filter(t => !t.isDefault).map(template => (
                  <option key={template.id} value={template.id}>
                    {template.name}
                  </option>
                ))}
              </optgroup>
            )}
          </select>
        )}
      </FormField>

      {/* Variables Quick Insert */}
      <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-3">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Sparkles size={16} className="text-blue-600 dark:text-blue-400" />
            <span className="text-sm font-medium text-blue-900 dark:text-blue-300">Variables</span>
          </div>
          <button
            onClick={() => setShowVariableHelp(!showVariableHelp)}
            className="text-xs text-blue-600 dark:text-blue-400 hover:text-blue-700 font-medium"
          >
            {showVariableHelp ? 'Hide' : 'Show'} Help
          </button>
        </div>
        
        {showVariableHelp && (
          <div className="mb-3 p-2 bg-white dark:bg-slate-800 rounded border border-blue-100">
            <p className="text-xs text-gray-600 dark:text-slate-400 mb-2">Available variables:</p>
            <div className="grid grid-cols-2 gap-1">
              {AVAILABLE_VARIABLES.map(v => (
                <div key={v.key} className="text-xs">
                  <span className="font-mono font-semibold text-blue-700">{v.key}</span>
                  <span className="text-gray-500 dark:text-slate-400"> - {v.description}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          {AVAILABLE_VARIABLES.map(variable => (
            <button
              key={variable.key}
              onClick={() => insertVariable(variable.key)}
              className="inline-flex items-center gap-1 px-2 py-1 bg-white dark:bg-slate-800 border border-blue-300 text-blue-700 rounded text-xs font-medium hover:bg-blue-100 transition-colors"
              title={variable.description}
            >
              <Type size={12} />
              {variable.key}
            </button>
          ))}
        </div>
      </div>

      {/* Message Textarea */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-sm font-medium text-gray-700 dark:text-slate-300">
            Message *
          </label>
          <div className="flex items-center gap-3 text-xs">
            <span className={`font-medium ${messageLength > MAX_SMS_LENGTH * 2 ? 'text-red-600' : 'text-gray-500 dark:text-slate-400'}`}>
              {messageLength} characters
            </span>
            <span className="text-gray-400 dark:text-slate-500">•</span>
            <span className={`font-medium ${smsCount > 2 ? 'text-orange-600' : 'text-gray-500 dark:text-slate-400'}`}>
              {smsCount} SMS
            </span>
          </div>
        </div>
        
        <textarea
          ref={textareaRef}
          id="message-textarea"
          value={message}
          onChange={(e) => onMessageChange(e.target.value)}
          placeholder="Type your message here. Use variables like {name}, {account}, etc."
          rows={6}
          className="bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 w-full px-4 py-3 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none font-sans"
        />
        
        {messageLength === 0 && (
          <div className="mt-2 flex items-start gap-2 text-sm text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg p-3">
            <AlertCircle size={16} className="mt-0.5 flex-shrink-0" />
            <p>Message is required. You can use templates or write a custom message.</p>
          </div>
        )}

        {messageLength > MAX_SMS_LENGTH * 3 && (
          <div className="mt-2 flex items-start gap-2 text-sm text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-3">
            <AlertCircle size={16} className="mt-0.5 flex-shrink-0" />
            <p>Message is very long ({smsCount} SMS). Consider shortening to reduce costs.</p>
          </div>
        )}
      </div>

      {/* Preview */}
      <div className="bg-gray-50 dark:bg-slate-900/50 border border-gray-200 dark:border-slate-700 rounded-lg p-4">
        <div className="flex items-center gap-2 mb-2">
          <MessageSquare size={16} className="text-gray-500 dark:text-slate-400" />
          <h4 className="text-sm font-medium text-gray-700 dark:text-slate-300">Preview (Example)</h4>
        </div>
        <div className="bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-600 rounded-lg p-3 text-sm text-gray-700 dark:text-slate-300 whitespace-pre-wrap">
          {message.replace(/{name}/g, 'John Doe')
            .replace(/{account}/g, 'ACC001')
            .replace(/{package}/g, '5 Mbps')
            .replace(/{amount}/g, '2000')
            .replace(/{date}/g, '31 Jan 2026')
            .replace(/{balance}/g, '500') || (
            <span className="text-gray-400 dark:text-slate-500 italic">Your message preview will appear here...</span>
          )}
        </div>
      </div>
    </div>
  );
}
