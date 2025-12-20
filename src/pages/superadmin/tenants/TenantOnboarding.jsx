import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft, ArrowRight, Check, Building2, User, Settings, Loader2 } from 'lucide-react';

import { tenantService } from '../../../services/superadmin';
import TenantBasicForm from './components/TenantBasicForm';
import TenantAdminForm from './components/TenantAdminForm';
import TenantCredentialsForm from './components/TenantCredentialsForm';
import OnboardingSummary from './components/OnboardingSummary';

// TenantOnboarding Page 
// Multi-step wizard for creating and configuring new tenants
const TenantOnboarding = () => {
  const navigate = useNavigate();

  // Wizard state
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [createdTenantId, setCreatedTenantId] = useState(null);

  // Form data
  const [tenantData, setTenantData] = useState({
    name: '',
    displayName: '',
    subdomain: '',
    subscriptionTier: 'basic',
    pricePerClient: 15.0
  });

  const [adminData, setAdminData] = useState({
    adminUsername: '',
    adminEmail: '',
    adminPassword: '',
    confirmPassword: ''
  });

  const [credentialsData, setCredentialsData] = useState({
    mikrotik: { routerId: '' },
    mpesa: {
      env: 'https://sandbox.safaricom.co.ke',
      consumerKey: '',
      consumerSecret: '',
      shortcode: ''
    },
    africastalking: {
      apiKey: '',
      username: '',
      senderId: ''
    }
  });

  // Steps configuration
  const steps = [
    {
      number: 1,
      title: 'Basic Info',
      description: 'Tenant details',
      icon: Building2
    },
    {
      number: 2,
      title: 'Admin User',
      description: 'Create admin account',
      icon: User
    },
    {
      number: 3,
      title: 'Credentials',
      description: 'Configure integrations',
      icon: Settings
    },
    {
      number: 4,
      title: 'Review',
      description: 'Confirm & create',
      icon: Check
    }
  ];

  // Step 1: Create tenant (basic info)
  const handleCreateTenant = async () => {
    setLoading(true);

    try {
      const result = await tenantService.createTenant(tenantData);

      if (result.success) {
        setCreatedTenantId(result.data.id);
        toast.success('Tenant created successfully');
        setCurrentStep(2);
      } else {
        toast.error(result.error);
      }
    } catch (error) {
      console.error('Create tenant error:', error);
      toast.error('Failed to create tenant');
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Setup admin user
  const handleSetupAdmin = async () => {
    if (!createdTenantId) {
      toast.error('Tenant not created yet');
      return;
    }

    setLoading(true);

    try {
      const result = await tenantService.setupTenantAdmin(createdTenantId, adminData);

      if (result.success) {
        toast.success('Admin user created successfully');
        setCurrentStep(3);
      } else {
        toast.error(result.error);
      }
    } catch (error) {
      console.error('Setup admin error:', error);
      toast.error('Failed to create admin user');
    } finally {
      setLoading(false);
    }
  };

  // Step 3: Configure credentials
  const handleConfigureCredentials = async () => {
    if (!createdTenantId) {
      toast.error('Tenant not created yet');
      return;
    }

    setLoading(true);

    try {
      // Configure all credentials in parallel
      const results = await Promise.allSettled([
        credentialsData.mikrotik.routerId 
          ? tenantService.configureMikrotik(createdTenantId, credentialsData.mikrotik)
          : Promise.resolve({ success: true }),
        credentialsData.mpesa.consumerKey 
          ? tenantService.configureMpesa(createdTenantId, credentialsData.mpesa)
          : Promise.resolve({ success: true }),
        credentialsData.africastalking.apiKey 
          ? tenantService.configureAfricasTalking(createdTenantId, credentialsData.africastalking)
          : Promise.resolve({ success: true })
      ]);

      const allSucceeded = results.every(
        r => r.status === 'fulfilled' && r.value.success
      );

      if (allSucceeded) {
        toast.success('Credentials configured successfully');
        setCurrentStep(4);
      } else {
        toast.error('Some credentials failed to configure');
      }
    } catch (error) {
      console.error('Configure credentials error:', error);
      toast.error('Failed to configure credentials');
    } finally {
      setLoading(false);
    }
  };

  
  // Navigate to next step
  const handleNext = () => {
    if (currentStep === 1) {
      handleCreateTenant();
    } else if (currentStep === 2) {
      handleSetupAdmin();
    } else if (currentStep === 3) {
      handleConfigureCredentials();
    } else if (currentStep === 4) {
      navigate(`/superadmin/tenants/${createdTenantId}`);
    }
  };

  
  // Navigate to previous step
  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  
  // Validate current step
  const isStepValid = () => {
    switch (currentStep) {
      case 1:
        return (
          tenantData.name &&
          tenantData.displayName &&
          tenantData.subdomain &&
          tenantData.pricePerClient > 0
        );
      case 2:
        return (
          adminData.adminUsername &&
          adminData.adminEmail &&
          adminData.adminPassword &&
          adminData.adminPassword === adminData.confirmPassword
        );
      case 3:
        // Credentials are optional, always valid
        return true;
      case 4:
        return true;
      default:
        return false;
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/superadmin/tenants')}
            className="p-2 hover:bg-gray-100 rounded-md transition-colors"
          >
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Add New Tenant</h1>
            <p className="text-gray-600 mt-1">
              Complete the setup wizard to onboard a new ISP tenant
            </p>
          </div>
        </div>
      </div>

      {/* Progress Steps */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-center justify-between">
          {steps.map((step, index) => {
            const StepIcon = step.icon;
            const isActive = currentStep === step.number;
            const isCompleted = currentStep > step.number;

            return (
              <div key={step.number} className="flex items-center flex-1">
                {/* Step Circle */}
                <div className="flex flex-col items-center">
                  <div
                    className={`w-12 h-12 rounded-full flex items-center justify-center border-2 transition-colors ${
                      isCompleted
                        ? 'bg-green-600 border-green-600 text-white'
                        : isActive
                        ? 'bg-green-50 border-green-600 text-green-600'
                        : 'bg-white border-gray-300 text-gray-400'
                    }`}
                  >
                    {isCompleted ? (
                      <Check size={20} />
                    ) : (
                      <StepIcon size={20} />
                    )}
                  </div>
                  <div className="mt-2 text-center">
                    <p
                      className={`text-sm font-medium ${
                        isActive ? 'text-green-600' : 'text-gray-600'
                      }`}
                    >
                      {step.title}
                    </p>
                    <p className="text-xs text-gray-500">{step.description}</p>
                  </div>
                </div>

                {/* Connector Line */}
                {index < steps.length - 1 && (
                  <div
                    className={`flex-1 h-0.5 mx-4 transition-colors ${
                      currentStep > step.number ? 'bg-green-600' : 'bg-gray-300'
                    }`}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Step Content */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        {currentStep === 1 && (
          <TenantBasicForm data={tenantData} onChange={setTenantData} />
        )}

        {currentStep === 2 && (
          <TenantAdminForm data={adminData} onChange={setAdminData} />
        )}

        {currentStep === 3 && (
          <TenantCredentialsForm
            data={credentialsData}
            onChange={setCredentialsData}
          />
        )}

        {currentStep === 4 && (
          <OnboardingSummary
            tenantData={tenantData}
            adminData={adminData}
            credentialsData={credentialsData}
          />
        )}
      </div>

      {/* Navigation Buttons */}
      <div className="flex items-center justify-between">
        <button
          onClick={handleBack}
          disabled={currentStep === 1 || loading}
          className="flex items-center gap-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          <ArrowLeft size={18} />
          Back
        </button>

        <button
          onClick={handleNext}
          disabled={!isStepValid() || loading}
          className="flex items-center gap-2 px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {loading ? (
            <>
              <Loader2 size={18} className="animate-spin" />
              Processing...
            </>
          ) : currentStep === 4 ? (
            <>
              Complete
              <Check size={18} />
            </>
          ) : (
            <>
              Next
              <ArrowRight size={18} />
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default TenantOnboarding;