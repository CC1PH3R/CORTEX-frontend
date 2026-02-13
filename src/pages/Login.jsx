import { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Mail, Lock, Eye, EyeOff, Loader2, AlertCircle, CheckCircle2, ArrowLeft, ShieldCheck } from 'lucide-react';
import OTPInput from '../components/ui/OTPInput';
import LegalAcceptanceModal from '../components/legal/LegalAcceptanceModal';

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
  const [currentStep, setCurrentStep] = useState(1); // 1 = credentials, 2 = OTP, 3 = Legal
  const [successMessage, setSuccessMessage] = useState(initialMessage);
  const [showLegalModal, setShowLegalModal] = useState(false);
  
  const { requestOTP, verifyOTP, completeLegalAcceptance } = useAuth();
  const navigate = useNavigate();

  // Email validation
  const validateEmail = (email) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  };

  const handleEmailChange = (e) => {
    const value = e.target.value;
    setEmail(value);
    
    if (error) setError('');
    if (successMessage) setSuccessMessage('');
    
    if (value && !validateEmail(value)) {
      setEmailError('Please enter a valid email address');
    } else {
      setEmailError('');
    }
  };

  const handlePasswordChange = (e) => {
    setPassword(e.target.value);
    if (error) setError('');
    if (successMessage) setSuccessMessage('');
  };

  // Step 1: Request OTP
  const handleRequestOTP = async (e) => {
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
        setSuccessMessage(result.message);
        setCurrentStep(2);
      } else {
        setError(result.message);
        setPassword('');
      }
    } catch (error) {
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // Step 2: Verify OTP (with role-based routing)
  const handleVerifyOTP = async (e, otpValue) => {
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
          navigate(result.redirectTo);
        }
      } else {
        setError(result.message);
        setOTP('');
      }
    } catch (error) {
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
        setError(result.message);
      }
    } catch (error) {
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
  };

  // Show legal modal if needed
  if (showLegalModal) {
    return <LegalAcceptanceModal onAccept={handleLegalAcceptance} />;
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50 p-4">
      <div className="w-full max-w-md p-8 bg-white rounded-2xl shadow-xl">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-orange-100 rounded-full mb-4">
            {currentStep === 1 ? (
              <Lock className="h-8 w-8 text-orange-600" />
            ) : (
              <ShieldCheck className="h-8 w-8 text-orange-600" />
            )}
          </div>
          <h2 className="text-3xl font-bold text-neutral-800 mb-2">
            {currentStep === 1 ? 'Welcome Back' : 'Verify Your Identity'}
          </h2>
          <p className="text-neutral-600">
            {currentStep === 1 
              ? 'Sign in to access your account' 
              : `Enter the code sent to ${email}`}
          </p>
        </div>

        {/* Success Message */}
        {successMessage && (
          <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg mb-6 flex items-start">
            <CheckCircle2 className="h-5 w-5 text-green-500 mr-2 flex-shrink-0 mt-0.5" />
            <div className="text-sm">{successMessage}</div>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6 flex items-start">
            <AlertCircle className="h-5 w-5 text-red-500 mr-2 flex-shrink-0 mt-0.5" />
            <div className="text-sm">{error}</div>
          </div>
        )}

        {/* Step 1: Credentials Form */}
        {currentStep === 1 && (
          <form onSubmit={handleRequestOTP} className="space-y-6">
            <div className="space-y-2">
              <label htmlFor="email" className="block text-sm font-medium text-neutral-700">
                Email address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className={`h-5 w-5 ${emailError ? 'text-red-500' : 'text-orange-500'}`} />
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
                  className={`block w-full pl-10 pr-3 py-3 border ${
                    emailError ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : 
                    'border-neutral-300 focus:ring-orange-500 focus:border-orange-500'
                  } rounded-lg placeholder-neutral-400 focus:outline-none focus:ring-2 transition-colors`}
                />
              </div>
              {emailError && (
                <p className="text-red-500 text-sm mt-1 flex items-center">
                  <AlertCircle className="w-4 h-4 mr-1" />
                  {emailError}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <label htmlFor="password" className="block text-sm font-medium text-neutral-700">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-orange-500" />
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
                  className="block w-full pl-10 pr-10 py-3 border border-neutral-300 rounded-lg placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-neutral-500 hover:text-orange-600 transition-colors"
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
                className="text-sm text-orange-600 hover:text-orange-700 font-medium transition-colors"
              >
                Forgot password?
              </Link>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-orange-600 hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 disabled:opacity-70 disabled:cursor-not-allowed transition-colors"
            >
              {isLoading ? (
                <>
                  <Loader2 className="animate-spin -ml-1 mr-2 h-4 w-4" />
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
              className="flex items-center text-sm text-neutral-600 hover:text-orange-600 transition-colors"
            >
              <ArrowLeft className="h-4 w-4 mr-1" />
              Back to login
            </button>

            <div className="space-y-2">
              <label htmlFor="otp" className="block text-sm font-medium text-neutral-700">
                Verification Code
              </label>
              <OTPInput
                value={otp}
                onChange={setOTP}
                onComplete={(code) => handleVerifyOTP(null, code)}
                length={6}
                disabled={isLoading}
              />
              <p className="text-xs text-neutral-500 text-center mt-2">
                Enter the 6-digit code from your email
              </p>
            </div>

            <button
              type="submit"
              disabled={isLoading || otp.length !== 6}
              className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-orange-600 hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 disabled:opacity-70 disabled:cursor-not-allowed transition-colors"
            >
              {isLoading ? (
                <>
                  <Loader2 className="animate-spin -ml-1 mr-2 h-4 w-4" />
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
                className="text-sm text-orange-600 hover:text-orange-700 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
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