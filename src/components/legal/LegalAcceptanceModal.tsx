import { useState } from 'react';
import { Shield, FileText, Lock, AlertCircle, CheckCircle2 } from 'lucide-react';
import { LoadingSpinner } from '@/components/ui';
import legalService from '../../services/admin/legal.service';
import toast from 'react-hot-toast';

interface LegalAcceptanceModalProps {
  onAccept: () => void;
}

const LegalAcceptanceModal = ({ onAccept }: LegalAcceptanceModalProps) => {
  const [activeTab, setActiveTab] = useState('tos');
  const [tosAccepted, setTosAccepted] = useState(false);
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasScrolledTos, setHasScrolledTos] = useState(false);
  const [hasScrolledPrivacy, setHasScrolledPrivacy] = useState(false);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const target = e.target as HTMLDivElement;
    const { scrollTop, scrollHeight, clientHeight } = target;
    const scrollPercentage = (scrollTop / (scrollHeight - clientHeight)) * 100;

    // Consider scrolled if user reaches 90% of the document
    if (scrollPercentage >= 90) {
      if (activeTab === 'tos') {
        setHasScrolledTos(true);
      } else if (activeTab === 'privacy') {
        setHasScrolledPrivacy(true);
      }
    }
  };

  const canSubmit = tosAccepted && privacyAccepted && hasScrolledTos && hasScrolledPrivacy;

  const handleSubmit = async () => {
    if (!canSubmit) return;

    setIsSubmitting(true);

    try {
      await legalService.recordAcceptance(['TOS', 'PRIVACY_POLICY']);
      toast.success('Terms accepted successfully');
      onAccept();
    } catch (error) {
      console.error('Failed to record acceptance:', error);
      toast.error('Failed to record acceptance. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const tabs = [
    { id: 'tos', label: 'Terms of Service', icon: FileText },
    { id: 'privacy', label: 'Privacy Policy', icon: Lock }
  ];

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-neutral-200">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
              <Shield className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-neutral-900">
                Legal Agreement Required
              </h2>
              <p className="text-sm text-neutral-600">
                Please review and accept to continue
              </p>
            </div>
          </div>

          {/* Info Banner */}
          <div className="mt-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-3 flex items-start gap-2">
            <AlertCircle className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-blue-800 dark:text-blue-300">
              You must read both documents completely and accept the terms to access the system.
            </p>
          </div>
        </div>

        {/* Tabs */}
        <div className="border-b border-neutral-200 bg-neutral-50">
          <div className="flex gap-2 px-6">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              const hasScrolled = tab.id === 'tos' ? hasScrolledTos : hasScrolledPrivacy;
              const isAccepted = tab.id === 'tos' ? tosAccepted : privacyAccepted;

              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`
                    flex items-center gap-2 px-4 py-3 border-b-2 font-medium text-sm transition-colors
                    ${isActive 
                      ? 'border-blue-600 text-blue-600' 
                      : 'border-transparent text-neutral-600 hover:text-neutral-900'
                    }
                  `}
                >
                  <Icon className="w-4 h-4" />
                  {tab.label}
                  {isAccepted && (
                    <CheckCircle2 className="w-4 h-4 text-green-600" />
                  )}
                  {!hasScrolled && (
                    <span className="ml-1 px-2 py-0.5 bg-blue-100 text-blue-700 text-xs rounded-full">
                      Must read
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Content */}
        <div 
          className="flex-1 overflow-y-auto p-6 prose prose-sm max-w-none"
          onScroll={handleScroll}
        >
          {activeTab === 'tos' && <TermsOfService />}
          {activeTab === 'privacy' && <PrivacyPolicy />}
        </div>

        {/* Footer with Checkboxes */}
        <div className="border-t border-neutral-200 p-6 bg-neutral-50">
          <div className="space-y-3 mb-4">
            {/* TOS Checkbox */}
            <label className="flex items-start gap-3 cursor-pointer group">
              <input
                type="checkbox"
                checked={tosAccepted}
                onChange={(e) => setTosAccepted(e.target.checked)}
                disabled={!hasScrolledTos}
                className="mt-1 w-5 h-5 text-blue-600 border-neutral-300 rounded focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
              />
              <div className="flex-1">
                <p className="text-sm font-medium text-neutral-900 group-hover:text-blue-600 transition-colors">
                  I have read and agree to the Terms of Service
                </p>
                {!hasScrolledTos && (
                  <p className="text-xs text-neutral-500 mt-1">
                    Please scroll through the entire document first
                  </p>
                )}
              </div>
            </label>

            {/* Privacy Checkbox */}
            <label className="flex items-start gap-3 cursor-pointer group">
              <input
                type="checkbox"
                checked={privacyAccepted}
                onChange={(e) => setPrivacyAccepted(e.target.checked)}
                disabled={!hasScrolledPrivacy}
                className="mt-1 w-5 h-5 text-blue-600 border-neutral-300 rounded focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
              />
              <div className="flex-1">
                <p className="text-sm font-medium text-neutral-900 group-hover:text-blue-600 transition-colors">
                  I have read and agree to the Privacy Policy
                </p>
                {!hasScrolledPrivacy && (
                  <p className="text-xs text-neutral-500 mt-1">
                    Please scroll through the entire document first
                  </p>
                )}
              </div>
            </label>
          </div>

          {/* Accept Button */}
          <button
            onClick={handleSubmit}
            disabled={!canSubmit || isSubmitting}
            className="w-full flex items-center justify-center gap-2 py-3 px-6 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-blue-600"
          >
            {isSubmitting ? (
              <>
                <LoadingSpinner inline size="sm" />
                Processing...
              </>
            ) : (
              <>
                <CheckCircle2 className="w-5 h-5" />
                Accept & Continue
              </>
            )}
          </button>

          {!canSubmit && (
            <p className="text-xs text-center text-neutral-500 mt-2">
              {!hasScrolledTos || !hasScrolledPrivacy
                ? 'Please read both documents completely'
                : 'Please check both boxes to continue'}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

// Terms of Service Content
const TermsOfService = () => (
  <div>
    <h1>Terms of Service</h1>
    <p className="text-sm text-neutral-600 mb-4">
      Last Updated: November 23, 2025 | Version 1.0
    </p>

    <h2>1. Service Description</h2>
    <p>
      Cortex Auto Bill ("the Service") is a comprehensive ISP billing and network management 
      platform designed to automate billing processes, manage MikroTik routers, process M-Pesa 
      payments, and handle client subscriptions for Internet Service Providers.
    </p>

    <h2>2. User Accounts</h2>
    <p>
      All user accounts are created by system administrators. You are responsible for maintaining 
      the confidentiality of your login credentials and all activities under your account.
    </p>

    <h2>3. Acceptable Use</h2>
    <p>You agree to use the Service only for lawful purposes and in accordance with these Terms:</p>
    <ul>
      <li>Maintain accurate client and billing information</li>
      <li>Not attempt to circumvent security measures</li>
      <li>Not interfere with the proper functioning of the Service</li>
      <li>Comply with all applicable data protection regulations</li>
    </ul>

    <h2>4. Service Availability</h2>
    <p>
      While we strive for 99% uptime, the Service is provided "as is" without warranty of 
      uninterrupted access. Scheduled maintenance will be communicated in advance when possible.
    </p>

    <h2>5. Data Accuracy</h2>
    <p>
      You are responsible for ensuring all data entered into the system (client information, 
      payment records, subscription details) is accurate and up-to-date.
    </p>

    <h2>6. Payment Processing</h2>
    <p>
      The Service integrates with third-party payment processors (M-Pesa). We are not responsible 
      for errors or delays in payment processing by these third parties.
    </p>

    <h2>7. Pricing & Billing</h2>
    <p>
      A one-time setup fee of KSH 3,000 is required to initiate service, covering configuration and onboarding.
    </p>
    <p>       
      Service fees are based on the number of active clients (KSH 15 per client per month). 
      Pricing may be adjusted with 30 days notice. You will be billed monthly in arrears.
    </p>
    <p>
      Billing date is the 10th of each month. We encourage timely payments to avoid service interruptions.
    </p>

    <h2>8. Limitation of Liability</h2>
    <p>
      We are not liable for indirect, incidental, or consequential damages arising from your 
      use of the Service, including but not limited to lost revenue, data loss, or service 
      interruptions affecting your ISP operations.
    </p>

    <h2>9. Service Termination</h2>
    <p>
      Either party may terminate service with 30 days written notice. Upon termination, you 
      will receive a data export of your records. We reserve the right to immediately suspend 
      access for violations of these Terms.
    </p>

    <h2>10. Changes to Terms</h2>
    <p>
      We may modify these Terms at any time. Material changes will require your acceptance 
      before continued use of the Service.
    </p>

    <h2>11. Governing Law</h2>
    <p>
      These Terms are governed by the laws of Kenya. Any disputes shall be resolved through 
      arbitration in Nairobi, Kenya.
    </p>

    <h2>12. Contact Information</h2>
    <p>
      For questions about these Terms, contact us at: support@cortexautobill.com
    </p>
  </div>
);

// Privacy Policy Content
const PrivacyPolicy = () => (
  <div>
    <h1>Privacy Policy</h1>
    <p className="text-sm text-neutral-600 mb-4">
      Last Updated: November 23, 2025 | Version 1.0
    </p>

    <h2>1. Information We Collect</h2>
    <p>We collect and process the following types of data:</p>
    <ul>
      <li><strong>Account Information:</strong> Username, email, password (encrypted)</li>
      <li><strong>Client Data:</strong> Client names, phone numbers, account details, subscription status</li>
      <li><strong>Payment Data:</strong> M-Pesa transaction codes, amounts, phone numbers (hashed)</li>
      <li><strong>System Logs:</strong> Login attempts, actions performed, IP addresses</li>
      <li><strong>Router Data:</strong> MikroTik configuration and status information</li>
    </ul>

    <h2>2. How We Use Your Information</h2>
    <p>Your data is used exclusively for:</p>
    <ul>
      <li>Providing billing and subscription management services</li>
      <li>Processing payments and reconciling transactions</li>
      <li>Sending SMS notifications to clients</li>
      <li>Managing network resources via MikroTik integration</li>
      <li>System security and fraud prevention</li>
      <li>Service improvements and support</li>
    </ul>

    <h2>3. Data Sharing & Third Parties</h2>
    <p>We share data only with essential service providers:</p>
    <ul>
      <li><strong>Safaricom M-Pesa:</strong> Payment processing</li>
      <li><strong>Africa's Talking:</strong> SMS delivery</li>
      <li><strong>MikroTik RouterOS:</strong> Network management</li>
      <li><strong>Phone Unhashing Service:</strong> Payment reconciliation</li>
    </ul>
    <p>
      We do not sell, rent, or share your data with third parties for marketing purposes.
    </p>

    <h2>4. Data Security</h2>
    <p>We implement industry-standard security measures:</p>
    <ul>
      <li>Encrypted data transmission (HTTPS/TLS)</li>
      <li>Password hashing using bcrypt</li>
      <li>Phone number hashing for privacy</li>
      <li>Role-based access control</li>
      <li>Regular security audits and updates</li>
      <li>Audit logging of all system actions</li>
    </ul>

    <h2>5. Data Retention</h2>
    <p>
      We retain your data for as long as your account is active. After account termination, 
      data is retained for 90 days for recovery purposes, then permanently deleted unless 
      legal obligations require longer retention.
    </p>
    <ul>
      <li>Transaction records: 1 years</li>
      <li>Audit logs: 90 days (rotating basis)</li>
      <li>Client records: Duration of active subscription + 90 days</li>
    </ul>

    <h2>6. Your Rights</h2>
    <p>You have the right to:</p>
    <ul>
      <li>Access your personal data</li>
      <li>Request data correction or deletion</li>
      <li>Export your data in machine-readable format</li>
      <li>Withdraw consent (where applicable)</li>
    </ul>

    <h2>7. Cookies & Tracking</h2>
    <p>
      We use essential cookies for authentication (refresh tokens). We do not use tracking 
      cookies or third-party analytics beyond basic server logs.
    </p>

    <h2>8. Data Breach Notification</h2>
    <p>
      In the event of a data breach affecting your information, we will notify you within 
      72 hours and provide details on the nature of the breach and remediation steps.
    </p>

    <h2>9. Children's Privacy</h2>
    <p>
      Our Service is not intended for use by individuals under 18 years of age. We do not 
      knowingly collect data from minors.
    </p>

    <h2>10. International Data Transfers</h2>
    <p>
      Your data is processed and stored in Kenya. Data may be transferred to third-party 
      service providers operating in other jurisdictions as listed in Section 3.
    </p>

    <h2>11. Changes to This Policy</h2>
    <p>
      We may update this Privacy Policy periodically. Material changes will require your 
      acceptance before continued use of the Service.
    </p>

    <h2>12. Contact Us</h2>
    <p>
      For privacy-related inquiries or to exercise your rights, contact us at: 
      privacy@cortexautobill.com
    </p>
  </div>
);

export default LegalAcceptanceModal;