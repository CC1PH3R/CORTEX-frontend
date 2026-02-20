import { useState } from 'react';
import { AlertCircle, DollarSign, User, Phone, Hash, FileText } from 'lucide-react';
import { Modal, ModalHeader, ModalBody, ModalFooter } from '../../../../components/ui/Modal';
import { Button } from '../../../../components/ui/Button';

export default function ManualPaymentModal({ isOpen, onClose, onSubmit }) {
  const [formData, setFormData] = useState({
    mpesaCode: '',
    amount: '',
    name: '',
    phone: '',
    billRefNumber: ''
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const validateForm = () => {
    const newErrors = {};

    if (!formData.mpesaCode.trim()) {
      newErrors.mpesaCode = 'M-Pesa code is required';
    } else if (formData.mpesaCode.length < 10) {
      newErrors.mpesaCode = 'M-Pesa code must be at least 10 characters';
    }

    if (!formData.amount) {
      newErrors.amount = 'Amount is required';
    } else if (parseFloat(formData.amount) <= 0) {
      newErrors.amount = 'Amount must be greater than 0';
    }

    if (!formData.billRefNumber.trim()) {
      newErrors.billRefNumber = 'Bill Reference is required';
    }

    if (!formData.name.trim()) {
      newErrors.name = 'Payer name is required';
    }

    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    } else if (formData.phone.trim().length !== 12) {
      newErrors.phone = 'Phone number must be exactly 12 digits';
    } else {
      const phoneRegex = /^254[17]\d{8}$/;
      if (!phoneRegex.test(formData.phone.trim())) {
        newErrors.phone = 'Invalid phone format. Use 2547XXXXXXXX or 2541XXXXXXXX';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit(formData);
    } finally {
      setSubmitting(false);
    }
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error for this field
    if (errors[field]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="lg">
      <ModalHeader>
        <div>
          <h3 className="text-xl font-semibold text-gray-900">Manual Payment Entry</h3>
          <p className="text-sm text-gray-600 mt-1">
            Add a payment manually when M-Pesa callback fails
          </p>
        </div>
      </ModalHeader>
      <form onSubmit={handleSubmit}>
        <ModalBody>
          {/* Info Alert */}
          <div className="mb-4">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <AlertCircle className="text-blue-600 flex-shrink-0 mt-0.5" size={20} />
                <div className="flex-1 text-sm">
                  <h4 className="font-medium text-blue-900 mb-1">Instructions</h4>
                  <ul className="text-blue-700 space-y-1 list-disc list-inside">
                    <li>Copy details exactly as they appear in the M-Pesa SMS</li>
                    <li>Payment will be marked as PENDING and processed in the next reconciliation</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
          {/* Form Fields */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* M-Pesa Code */}
          <div className="col-span-1">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              M-Pesa Code <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Hash className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input
            type="text"
            value={formData.mpesaCode}
            onChange={(e) => handleChange('mpesaCode', e.target.value.toUpperCase())}
            placeholder="e.g., SKG4H2X8YZ"
            className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent uppercase font-mono ${
              errors.mpesaCode ? 'border-red-300' : 'border-gray-300'
            }`}
              />
            </div>
            {errors.mpesaCode && (
              <p className="text-red-600 text-xs mt-1">{errors.mpesaCode}</p>
            )}
            <p className="text-xs text-gray-500 mt-1">
              The transaction ID from the M-Pesa confirmation message
            </p>
          </div>
          {/* Amount */}
          <div className="col-span-1">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Amount (KES) <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input
            type="number"
            step="0.01"
            min="0"
            value={formData.amount}
            onChange={(e) => handleChange('amount', e.target.value)}
            placeholder="e.g., 1000"
            className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
              errors.amount ? 'border-red-300' : 'border-gray-300'
            }`}
              />
            </div>
            {errors.amount && (
              <p className="text-red-600 text-xs mt-1">{errors.amount}</p>
            )}
          </div>
          {/* Bill Reference */}
          <div className="col-span-1">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Bill Reference (Account) <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <FileText className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input
            type="text"
            value={formData.billRefNumber}
            onChange={(e) => handleChange('billRefNumber', e.target.value.toUpperCase())}
            placeholder="e.g., ACC0001"
            className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent uppercase font-mono ${
              errors.billRefNumber ? 'border-red-300' : 'border-gray-300'
            }`}
              />
            </div>
            {errors.billRefNumber && (
              <p className="text-red-600 text-xs mt-1">{errors.billRefNumber}</p>
            )}
            <p className="text-xs text-gray-500 mt-1">
              The account number provided in the M-Pesa transaction
            </p>
          </div>
          {/* Payer Name */}
          <div className="col-span-1">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              First Name <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input
            type="text"
            value={formData.name}
            onChange={(e) => handleChange('name', e.target.value)}
            placeholder="e.g., JOHN"
            className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
              errors.name ? 'border-red-300' : 'border-gray-300'
            }`}
              />
            </div>
            {errors.name && (
              <p className="text-red-600 text-xs mt-1">{errors.name}</p>
            )}
          </div>
          {/* Phone Number */}
          <div className="col-span-1">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Phone Number <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input
            type="tel"
            value={formData.phone}
            onChange={(e) => {
              let v = e.target.value.replace(/\D/g, '');
              if (!v.startsWith('254')) v = '254' + v;
              v = v.slice(0, 12);
              handleChange('phone', v);
            }}
            onFocus={() => {
              if (!formData.phone) handleChange('phone', '254');
            }}
            placeholder="254712345678"
            maxLength={12}
            className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
              errors.phone ? 'border-red-300' : 'border-gray-300'
            }`}
              />
            </div>
            {errors.phone && (
              <p className="text-red-600 text-xs mt-1">{errors.phone}</p>
            )}
            <p className="text-xs text-gray-500 mt-1">
              Format: 254XXXXXXXXX (e.g., 254712345678)
            </p>
          </div>
          </div>
        </ModalBody>
        <ModalFooter>
          <Button variant="outline" type="button" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" loading={submitting}>
            Create Payment
          </Button>
        </ModalFooter>
      </form>
    </Modal>
  );
}