import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, Building2, User, Settings } from 'lucide-react';

import { tenantService } from '@/services/superadmin';
import TenantBasicForm from './components/TenantBasicForm';
import TenantAdminForm from './components/TenantAdminForm';
import TenantCredentialsForm from './components/TenantCredentialsForm';
import OnboardingSummary from './components/OnboardingSummary';
import useToast from '@/hooks/useToast';
import type { TenantCredentialsData } from '@/types/models';
import { Card, CardBody } from '@/components/ui/Card';
import Button from '@/components/ui/Button/Button';

// TenantOnboarding Page 
// Multi-step wizard for creating and configuring new tenants
const TenantOnboarding = () => {
  const navigate = useNavigate();
  const toast = useToast();

  // Wizard state
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [createdTenantId, setCreatedTenantId] = useState<number | null>(null);

  // Form data
  const [tenantData, setTenantData] = useState({
    name: '',
    displayName: '',
    subdomain: '',
    subscriptionTier: 'basic',
    pricePerClient: 15.0,
    hotspotCommissionPercent: 5,
    referralCode: '',
  });

  const [adminData, setAdminData] = useState({
    adminUsername: '',
    adminEmail: '',
    adminPassword: '',
    confirmPassword: ''
  });

  const [credentialsData, setCredentialsData] = useState<TenantCredentialsData>({
    mikrotik: { routerId: '' },
    mpesa: {
      env: 'https://sandbox.safaricom.co.ke',
      consumerKey: '',
      consumerSecret: '',
      shortcode: '',
      passkey: ''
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
    } catch (error: unknown) {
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
      const result = await tenantService.setupTenantAdmin(createdTenantId, {
        username: adminData.adminUsername,
        email: adminData.adminEmail,
        password: adminData.adminPassword
      });

      if (result.success) {
        toast.success('Admin user created successfully');
        setCurrentStep(3);
      } else {
        toast.error(result.error);
      }
    } catch (error: unknown) {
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
          ? tenantService.configureMikrotik(createdTenantId, credentialsData.mikrotik as any)
          : Promise.resolve({ success: true }),
        credentialsData.mpesa.consumerKey 
          ? tenantService.configureMpesa(createdTenantId, credentialsData.mpesa as unknown as Record<string, string>)
          : Promise.resolve({ success: true }),
        credentialsData.africastalking.apiKey 
          ? tenantService.configureAfricasTalking(createdTenantId, credentialsData.africastalking)
          : Promise.resolve({ success: true })
      ]);

      const allSucceeded = results.every(
        (r: PromiseSettledResult<{ success: boolean }>) => r.status === 'fulfilled' && r.value.success
      );

      if (allSucceeded) {
        toast.success('Credentials configured successfully');
        setCurrentStep(4);
      } else {
        toast.error('Some credentials failed to configure');
      }
    } catch (error: unknown) {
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
      navigate('/superadmin/tenants');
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
    <div className="max-w-6xl mx-auto space-y-4">
      {/* Header + compact stepper */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" onClick={() => navigate('/superadmin/tenants')}>
            <ArrowLeft size={20} />
          </Button>
          <div>
            <h1 className="text-xl font-bold text-gray-800 dark:text-slate-200">Add New Tenant</h1>
            <p className="text-sm text-gray-600 dark:text-slate-400">
              Complete the setup wizard to onboard a new ISP tenant
            </p>
          </div>
        </div>

        <div className="flex items-center flex-1 max-w-xl lg:ml-8">
          {steps.map((step, index) => {
            const StepIcon = step.icon;
            const isActive = currentStep === step.number;
            const isCompleted = currentStep > step.number;

            return (
              <div key={step.number} className="flex items-center flex-1 last:flex-none">
                <div className="flex items-center gap-2">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center border-2 shrink-0 transition-colors ${
                      isCompleted
                        ? 'bg-green-600 border-green-600 text-white'
                        : isActive
                        ? 'bg-green-50 dark:bg-green-900/30 border-green-600 text-green-600'
                        : 'bg-white dark:bg-slate-800 border-gray-300 dark:border-slate-600 text-gray-400 dark:text-slate-500'
                    }`}
                  >
                    {isCompleted ? <Check size={14} /> : <StepIcon size={14} />}
                  </div>
                  <div className="hidden sm:block">
                    <p
                      className={`text-xs font-medium leading-tight ${
                        isActive ? 'text-green-600' : 'text-gray-600 dark:text-slate-400'
                      }`}
                    >
                      {step.title}
                    </p>
                    <p className="text-[11px] text-gray-500 dark:text-slate-500 leading-tight">
                      {step.description}
                    </p>
                  </div>
                </div>

                {index < steps.length - 1 && (
                  <div
                    className={`flex-1 h-0.5 mx-2 min-w-4 transition-colors ${
                      currentStep > step.number ? 'bg-green-600' : 'bg-gray-300 dark:bg-slate-600'
                    }`}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Step Content + actions */}
      <Card>
        <CardBody className="space-y-4">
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

        <div className="flex items-center justify-between pt-3 border-t border-gray-200 dark:border-slate-700">
          <Button
            variant="outline"
            onClick={handleBack}
            disabled={currentStep === 1 || loading}
          >
            <ArrowLeft size={18} />
            Back
          </Button>

          <Button
            variant="success"
            onClick={handleNext}
            disabled={!isStepValid()}
            loading={loading}
          >
            {currentStep === 4 ? (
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
          </Button>
        </div>
        </CardBody>
      </Card>
    </div>
  );
};

export default TenantOnboarding;
