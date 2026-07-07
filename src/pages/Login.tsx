import { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Mail, Lock, Eye, EyeOff, AlertCircle, CheckCircle2, ArrowLeft } from 'lucide-react';
import { LoadingSpinner } from '@/components/ui';
import OTPInput from '@/components/ui/OTPInput';
import LegalAcceptanceModal from '@/components/legal/LegalAcceptanceModal';

const Login = () => {
  const location = useLocation();
  const initialMessage = location.state?.message || '';

  // Form state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOTP] = useState('');
  
  // UI state
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [emailTouched, setEmailTouched] = useState(false);
  const [currentStep, setCurrentStep] = useState(1); // 1 = credentials, 2 = OTP, 3 = Legal
  const [successMessage, setSuccessMessage] = useState(initialMessage);
  const [showLegalModal, setShowLegalModal] = useState(false);
  
  const { requestOTP, verifyOTP, completeLegalAcceptance } = useAuth();
  const navigate = useNavigate();

  // Email validation
  const validateEmail = (value: string) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(value);
  };

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setEmail(value);
    
    if (error) setError('');
    if (successMessage) setSuccessMessage('');
    
    // Clear error when user starts typing again
    if (emailError && emailTouched) {
      setEmailError('');
    }
  };

  const handleEmailBlur = () => {
    setEmailTouched(true);
    
    // Only validate if field is not empty
    if (email && !validateEmail(email)) {
      setEmailError('Please enter a valid email address');
    } else {
      setEmailError('');
    }
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPassword(e.target.value);
    if (error) setError('');
    if (successMessage) setSuccessMessage('');
  };

  // Step 1: Request OTP
  const handleRequestOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email || !validateEmail(email) || !password) {
      setError('Please enter valid email and password');
      return;
    }
    
    setError('');
    setEmailError('');
    setSuccessMessage('');
    setIsLoading(true);

    try {
      const result = await requestOTP(email, password);
      
      if (result.success) {
        setSuccessMessage(result.message || '');
        setCurrentStep(2);
      } else {
        setError(result.message || '');
        setPassword('');
      }
    } catch (error: unknown) {
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // Step 2: Verify OTP (with role-based routing)
  const handleVerifyOTP = async (e?: React.FormEvent, otpValue?: string) => {
    e?.preventDefault();
    
    const codeToVerify = otpValue || otp;
    
    if (codeToVerify.length !== 6) {
      setError('Please enter the complete 6-digit code');
      return;
    }
    
    setError('');
    setIsLoading(true);

    try {
      const result = await verifyOTP(email, codeToVerify);
      
      if (result.success) {
        // Check if user needs to accept legal documents
        if (result.requiresLegalAcceptance) {
          setCurrentStep(3);
          setShowLegalModal(true);
        } else {
          // No legal acceptance needed, route based on role
          navigate(result.redirectTo || '/');
        }
      } else {
        setError(result.message || '');
        setOTP('');
      }
    } catch (error: unknown) {
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // Step 3: Legal acceptance complete (Admin only)
  const handleLegalAcceptance = () => {
    completeLegalAcceptance();
    setShowLegalModal(false);
    navigate('/mikrotik');
  };

  // Resend OTP
  const handleResendOTP = async () => {
    setError('');
    setSuccessMessage('');
    setIsLoading(true);

    try {
      const result = await requestOTP(email, password);
      
      if (result.success) {
        setSuccessMessage('A new verification code has been sent to your email');
        setOTP('');
      } else {
        setError(result.message || '');
      }
    } catch (error: unknown) {
      setError('Failed to resend code. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // Go back to step 1
  const handleBackToCredentials = () => {
    setCurrentStep(1);
    setOTP('');
    setError('');
    setSuccessMessage('');
    setEmailError('');
    setEmailTouched(false);
  };

  // Show legal modal if needed
  if (showLegalModal) {
    return <LegalAcceptanceModal onAccept={handleLegalAcceptance} />;
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-sky-50 via-blue-50 to-indigo-50 p-4 relative overflow-hidden">
      {/* Background Image - Distributed Network */}
      <div className="absolute inset-0 z-0">
        <img 
          src="/interconnected.webp" 
          alt="Distributed network connections" 
          className="w-full h-full object-cover opacity-80"
        />
      </div>
      
      <div className="w-full max-w-md p-8 bg-white/85 dark:bg-slate-900/70 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/30 dark:border-slate-700/40 relative z-10">
        {/* Header */}
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-neutral-900 dark:text-white mb-2 drop-shadow-sm">
            {currentStep === 1 ? 'Welcome Back' : 'Verify Your Identity'}
          </h2>
          <p className="text-neutral-700 dark:text-slate-300 drop-shadow-sm">
            {currentStep === 1 
              ? 'Sign in to access your account' 
              : `Enter the code sent to ${email}`}
          </p>
        </div>

        {/* Success Message */}
        {successMessage && (
            <div className="bg-green-500/20 backdrop-blur-md border border-green-400/40 text-green-900 dark:text-green-200 px-4 py-3 rounded-lg mb-6 flex items-start shadow-lg">
            <CheckCircle2 className="h-5 w-5 text-green-500 mr-2 flex-shrink-0 mt-0.5" />
            <div className="text-sm">{successMessage}</div>
          </div>
        )}

        {/* Error Message */}
        {error && (
            <div className="bg-red-500/20 backdrop-blur-md border border-red-400/40 text-red-900 dark:text-red-200 px-4 py-3 rounded-lg mb-6 flex items-start shadow-lg">
            <AlertCircle className="h-5 w-5 text-red-500 mr-2 flex-shrink-0 mt-0.5" />
            <div className="text-sm">{error}</div>
          </div>
        )}

        {/* Step 1: Credentials Form */}
        {currentStep === 1 && (
          <form onSubmit={handleRequestOTP} className="space-y-6">
            <div className="space-y-2">
              <label htmlFor="email" className="block text-sm font-semibold text-neutral-800 dark:text-slate-200 drop-shadow-sm">
                Email address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className={`h-5 w-5 ${emailError && emailTouched ? 'text-red-600' : 'text-neutral-700 dark:text-slate-400'}`} />
                </div>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="Enter your email"
                  required
                  value={email}
                  onChange={handleEmailChange}
                  onBlur={handleEmailBlur}
                  className={`block w-full pl-10 pr-3 py-3 bg-white/70 dark:bg-slate-800/50 text-gray-900 dark:text-slate-100 backdrop-blur-md border ${
                    emailError && emailTouched ? 'border-red-400/60 focus:ring-red-500 focus:border-red-500' : 
                    'border-white/40 focus:ring-blue-500 focus:border-blue-400'
                  } rounded-lg placeholder-neutral-500 dark:placeholder-slate-400 focus:outline-none focus:ring-2 transition-colors shadow-inner`}
                />
              </div>
              {emailError && emailTouched && (
                <div className="bg-red-100/80 backdrop-blur-sm rounded-lg px-3 py-2 mt-1">
                  <p className="text-red-800 text-sm font-medium flex items-center">
                    <AlertCircle className="w-4 h-4 mr-1 flex-shrink-0" />
                    {emailError}
                  </p>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <label htmlFor="password" className="block text-sm font-semibold text-neutral-800 dark:text-slate-200 drop-shadow-sm">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-neutral-700 dark:text-slate-400" />
                </div>
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  required
                  value={password}
                  onChange={handlePasswordChange}
                  className="block w-full pl-10 pr-10 py-3 bg-white/70 dark:bg-slate-800/50 text-gray-900 dark:text-slate-100 backdrop-blur-md border border-white/40 dark:border-slate-600/50 rounded-lg placeholder-neutral-500 dark:placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-400 transition-colors shadow-inner"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-neutral-700 dark:text-slate-400 hover:text-blue-600 transition-colors"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>

            {/* Forgot Password Link */}
            <div className="flex items-center justify-end">
              <Link
                to="/forgot-password"
                className="text-sm text-blue-700 hover:text-blue-800 font-semibold transition-colors drop-shadow-sm"
              >
                Forgot password?
              </Link>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex justify-center items-center py-3 px-4 border border-blue-400/50 rounded-lg shadow-lg text-sm font-semibold text-white bg-blue-600/90 backdrop-blur-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-70 disabled:cursor-not-allowed transition-all transform hover:scale-[1.02]"
            >
              {isLoading ? (
                <>
                  <LoadingSpinner inline size="sm" className="-ml-1 mr-2" />
                  Sending verification code...
                </>
              ) : (
                'Continue'
              )}
            </button>
          </form>
        )}

        {/* Step 2: OTP Verification Form */}
        {currentStep === 2 && (
          <form onSubmit={handleVerifyOTP} className="space-y-6">
            {/* Back button */}
            <button
              type="button"
              onClick={handleBackToCredentials}
              className="flex items-center text-sm text-neutral-700 dark:text-slate-300 hover:text-blue-700 font-medium transition-colors drop-shadow-sm"
            >
              <ArrowLeft className="h-4 w-4 mr-1" />
              Back to login
            </button>

            <div className="space-y-2">
              <label htmlFor="otp" className="block text-sm font-semibold text-neutral-800 dark:text-slate-200 drop-shadow-sm">
                Verification Code
              </label>
              <OTPInput
                value={otp}
                onChange={setOTP}
                onComplete={(code) => handleVerifyOTP(undefined, code)}
                length={6}
                disabled={isLoading}
              />
              <p className="text-xs text-neutral-500 dark:text-slate-400 text-center mt-2">
                Enter the 6-digit code from your email
              </p>
            </div>

            <button
              type="submit"
              disabled={isLoading || otp.length !== 6}
              className="w-full flex justify-center items-center py-3 px-4 border border-blue-400/50 rounded-lg shadow-lg text-sm font-semibold text-white bg-blue-600/90 backdrop-blur-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-70 disabled:cursor-not-allowed transition-all transform hover:scale-[1.02]"
            >
              {isLoading ? (
                <>
                  <LoadingSpinner inline size="sm" className="-ml-1 mr-2" />
                  Verifying...
                </>
              ) : (
                'Verify & Sign In'
              )}
            </button>

            {/* Resend OTP */}
            <div className="text-center">
              <button
                type="button"
                onClick={handleResendOTP}
                disabled={isLoading}
                className="text-sm text-blue-700 hover:text-blue-800 font-semibold disabled:opacity-50 disabled:cursor-not-allowed drop-shadow-sm"
              >
                Didn't receive the code? Resend
              </button>
            </div>
          </form>
        )}

      </div>
    </div>
  );
};

export default Login;
