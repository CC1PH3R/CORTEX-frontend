import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowLeft, AlertCircle, CheckCircle2 } from 'lucide-react';
import { Button, FormField, Input  } from '@/components/ui';
import { useAuth } from '@/context/AuthContext';
import { authButtonClass, authInputClass, authInputErrorClass, authLabelClass } from './authStyles';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [emailSent, setEmailSent] = useState(false);

  const { requestPasswordReset } = useAuth();

  // Email validation
  const validateEmail = (value: string) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(value);
  };

  const [emailTouched, setEmailTouched] = useState(false);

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email || !validateEmail(email)) {
      setError('Please enter a valid email address');
      return;
    }
    
    setError('');
    setEmailError('');
    setIsLoading(true);

    try {
      const result = await requestPasswordReset(email);
      
      if (result.success) {
        setSuccessMessage(result.message || '');
        setEmailSent(true);
        setEmail('');
      } else {
        setError(result.message || '');
      }
    } catch (error: unknown) {
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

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
            {emailSent ? 'Check Your Email' : 'Forgot Password?'}
          </h2>
          <p className="text-neutral-700 dark:text-slate-300 drop-shadow-sm">
            {emailSent 
              ? 'We\'ve sent password reset instructions to your email'
              : 'Enter your email address and we\'ll send you a link to reset your password'}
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

        {!emailSent ? (
          <>
            {/* Email Form */}
            <form onSubmit={handleSubmit} className="space-y-6">
              <FormField
                label={<span className={authLabelClass}>Email address</span>}
                error={emailError && emailTouched ? emailError : undefined}
              >
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail className={`h-5 w-5 ${emailError && emailTouched ? 'text-red-600' : 'text-neutral-700 dark:text-slate-400'}`} />
                  </div>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="Enter your email"
                    required
                    value={email}
                    onChange={handleEmailChange}
                    onBlur={handleEmailBlur}
                    hasError={Boolean(emailError && emailTouched)}
                    className={`pl-10 ${authInputClass} ${emailError && emailTouched ? authInputErrorClass : ''}`}
                  />
                </div>
              </FormField>

              <Button type="submit" loading={isLoading} className={authButtonClass}>
                {isLoading ? 'Sending reset link...' : 'Send Reset Link'}
              </Button>
            </form>

            {/* Back to Login */}
            <div className="mt-6">
              <Link
                to="/login"
                className="flex items-center justify-center text-sm text-neutral-700 dark:text-slate-300 hover:text-blue-700 font-medium transition-colors drop-shadow-sm"
              >
                <ArrowLeft className="h-4 w-4 mr-1" />
                Back to login
              </Link>
            </div>
          </>
        ) : (
          <>
            {/* Email Sent Success State */}
            <div className="space-y-6">
              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                <h3 className="text-sm font-medium text-blue-900 dark:text-blue-300 mb-2">Next Steps:</h3>
                <ol className="text-sm text-blue-800 dark:text-blue-400 space-y-1 list-decimal list-inside">
                  <li>Check your email inbox</li>
                  <li>Click the password reset link (valid for 15 minutes)</li>
                  <li>Create a new password</li>
                  <li>Sign in with your new password</li>
                </ol>
              </div>

              <p className="text-sm text-neutral-700 dark:text-slate-300 text-center drop-shadow-sm">
                Didn't receive the email? Check your spam folder or{' '}
                <button
                  onClick={() => {
                    setEmailSent(false);
                    setSuccessMessage('');
                  }}
                  className="text-blue-700 hover:text-blue-800 font-semibold"
                >
                  try again
                </button>
              </p>

              <Link
                to="/login"
                className="block text-center text-sm text-neutral-700 dark:text-slate-300 hover:text-blue-700 font-medium transition-colors drop-shadow-sm"
              >
                <ArrowLeft className="h-4 w-4 inline mr-1" />
                Back to login
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default ForgotPassword;
