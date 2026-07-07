import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { Lock, Eye, EyeOff, AlertCircle, CheckCircle2, ArrowLeft } from 'lucide-react';
import { Button, FormField, Input, LoadingSpinner } from '@/components/ui';
import { useAuth } from '@/context/AuthContext';
import { authButtonClass, authInputClass, authInputErrorClass, authLabelClass } from './authStyles';

const ResetPassword = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { verifyResetToken, resetPassword } = useAuth();

  const [token, setToken] = useState('');
  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  const [isVerifying, setIsVerifying] = useState(true);
  const [isResetting, setIsResetting] = useState(false);
  const [tokenValid, setTokenValid] = useState(false);
  
  const [error, setError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [confirmError, setConfirmError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Verify token on mount
  useEffect(() => {
    const resetToken = searchParams.get('token');
    
    if (!resetToken) {
      setError('Invalid reset link. Please request a new password reset.');
      setIsVerifying(false);
      return;
    }

    setToken(resetToken);
    verifyToken(resetToken);
  }, [searchParams]);

  const verifyToken = async (resetToken: string) => {
    try {
      const result = await verifyResetToken(resetToken);
      
      if (result.valid) {
        setTokenValid(true);
        setEmail(result.email || '');
      } else {
        setError(result.error || 'This password reset link is invalid or has expired.');
        setTokenValid(false);
      }
    } catch (error: unknown) {
      setError('Failed to verify reset link. Please try again.');
      setTokenValid(false);
    } finally {
      setIsVerifying(false);
    }
  };

  // Password validation
  const validatePassword = (password: string) => {
    if (password.length < 8) {
      return 'Password must be at least 8 characters long';
    }
    if (!/[A-Z]/.test(password)) {
      return 'Password must contain at least one uppercase letter';
    }
    if (!/[a-z]/.test(password)) {
      return 'Password must contain at least one lowercase letter';
    }
    if (!/[0-9]/.test(password)) {
      return 'Password must contain at least one number';
    }
    return '';
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setNewPassword(value);
    
    if (error) setError('');
    
    const validation = validatePassword(value);
    setPasswordError(validation);
    
    // Check confirm password match
    if (confirmPassword && value !== confirmPassword) {
      setConfirmError('Passwords do not match');
    } else {
      setConfirmError('');
    }
  };

  const handleConfirmPasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setConfirmPassword(value);
    
    if (error) setError('');
    
    if (value !== newPassword) {
      setConfirmError('Passwords do not match');
    } else {
      setConfirmError('');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Final validation
    const passwordValidation = validatePassword(newPassword);
    if (passwordValidation) {
      setPasswordError(passwordValidation);
      return;
    }
    
    if (newPassword !== confirmPassword) {
      setConfirmError('Passwords do not match');
      return;
    }
    
    setError('');
    setPasswordError('');
    setConfirmError('');
    setIsResetting(true);

    try {
      const result = await resetPassword(token, newPassword);
      
      if (result.success) {
        setSuccessMessage(result.message || '');
        
        // Redirect to login after 3 seconds
        setTimeout(() => {
          navigate('/login', { 
            state: { message: 'Password reset successful. Please login with your new password.' }
          });
        }, 3000);
      } else {
        setError(result.error || 'Failed to reset password. Please try again.');
      }
    } catch (error: unknown) {
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setIsResetting(false);
    }
  };

  // Loading state
  if (isVerifying) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-sky-50 via-blue-50 to-indigo-50 p-4 relative overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img 
            src="/interconnected.webp" 
            alt="Distributed network connections" 
            className="w-full h-full object-cover opacity-80"
          />
        </div>
        <div className="text-center relative z-10">
          <LoadingSpinner size="lg" message="Verifying reset link..." />
        </div>
      </div>
    );
  }

  // Invalid token state
  if (!tokenValid) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-sky-50 via-blue-50 to-indigo-50 p-4 relative overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img 
            src="/interconnected.webp" 
            alt="Distributed network connections" 
            className="w-full h-full object-cover opacity-70"
          />
        </div>
        
        <div className="w-full max-w-md p-8 bg-white/85 dark:bg-slate-900/70 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/30 dark:border-slate-700/40 relative z-10">
          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold text-neutral-900 dark:text-white mb-2 drop-shadow-sm">Invalid Reset Link</h2>
          </div>
          
          <div className="bg-red-500/20 backdrop-blur-md border border-red-400/40 text-red-900 dark:text-red-200 px-4 py-3 rounded-lg mb-6 shadow-lg">
            <p className="text-sm font-medium">{error}</p>
          </div>
          
          <div className="space-y-3">
            <Link
              to="/forgot-password"
              className={`block text-center ${authButtonClass} py-3 px-4 rounded-lg text-sm font-semibold text-white`}
            >
              Request New Reset Link
            </Link>
            
            <Link
              to="/login"
              className="block text-center text-sm text-neutral-700 dark:text-slate-300 hover:text-blue-700 font-medium transition-colors drop-shadow-sm"
            >
              <ArrowLeft className="h-4 w-4 inline mr-1" />
              Back to login
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Success state
  if (successMessage) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-sky-50 via-blue-50 to-indigo-50 p-4 relative overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img 
            src="/interconnected.webp" 
            alt="Distributed network connections" 
            className="w-full h-full object-cover opacity-70"
          />
        </div>
        
        <div className="w-full max-w-md p-8 bg-white/85 dark:bg-slate-900/70 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/30 dark:border-slate-700/40 relative z-10">
          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold text-neutral-900 dark:text-white mb-2 drop-shadow-sm">Password Reset Successful!</h2>
          </div>
          
          <div className="bg-green-500/20 backdrop-blur-md border border-green-400/40 text-green-900 dark:text-green-200 px-4 py-3 rounded-lg mb-6 shadow-lg">
            <p className="text-sm font-medium">{successMessage}</p>
          </div>
          
          <p className="text-center text-sm text-neutral-700 dark:text-slate-300 font-medium drop-shadow-sm">
            Redirecting to login page...
          </p>
        </div>
      </div>
    );
  }

  // Reset password form
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-sky-50 via-blue-50 to-indigo-50 p-4 relative overflow-hidden">
      <div className="absolute inset-0 z-0">
        <img 
          src="/interconnected.webp" 
          alt="Distributed network connections" 
          className="w-full h-full object-cover opacity-70"
        />
      </div>
      
      <div className="w-full max-w-md p-8 bg-white/85 dark:bg-slate-900/70 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/30 dark:border-slate-700/40 relative z-10">
        {/* Header */}
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-neutral-900 dark:text-white mb-2 drop-shadow-sm">Reset Password</h2>
          <p className="text-neutral-700 dark:text-slate-300 drop-shadow-sm">Enter your new password for {email}</p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-500/20 backdrop-blur-md border border-red-400/40 text-red-900 dark:text-red-200 px-4 py-3 rounded-lg mb-6 flex items-start shadow-lg">
            <AlertCircle className="h-5 w-5 text-red-500 mr-2 flex-shrink-0 mt-0.5" />
            <div className="text-sm">{error}</div>
          </div>
        )}

        {/* Reset Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          <FormField
            label={<span className={authLabelClass}>New Password</span>}
            error={passwordError || undefined}
            helperText="Must be at least 8 characters with uppercase, lowercase, and numbers"
          >
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Lock className={`h-5 w-5 ${passwordError ? 'text-red-600' : 'text-neutral-700 dark:text-slate-400'}`} />
              </div>
              <Input
                id="newPassword"
                name="newPassword"
                type={showNewPassword ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="Enter new password"
                required
                value={newPassword}
                onChange={handlePasswordChange}
                hasError={Boolean(passwordError)}
                className={`pl-10 pr-10 ${authInputClass} ${passwordError ? authInputErrorClass : ''}`}
              />
              <button
                type="button"
                onClick={() => setShowNewPassword(!showNewPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-neutral-700 dark:text-slate-400 hover:text-blue-600 transition-colors"
              >
                {showNewPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
          </FormField>

          <FormField
            label={<span className={authLabelClass}>Confirm Password</span>}
            error={confirmError || undefined}
          >
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Lock className={`h-5 w-5 ${confirmError ? 'text-red-600' : 'text-neutral-700 dark:text-slate-400'}`} />
              </div>
              <Input
                id="confirmPassword"
                name="confirmPassword"
                type={showConfirmPassword ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="Confirm new password"
                required
                value={confirmPassword}
                onChange={handleConfirmPasswordChange}
                hasError={Boolean(confirmError)}
                className={`pl-10 pr-10 ${authInputClass} ${confirmError ? authInputErrorClass : ''}`}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-neutral-700 dark:text-slate-400 hover:text-blue-600 transition-colors"
              >
                {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
          </FormField>

          <Button
            type="submit"
            loading={isResetting}
            disabled={!!passwordError || !!confirmError}
            className={authButtonClass}
          >
            {isResetting ? 'Resetting password...' : 'Reset Password'}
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
      </div>
    </div>
  );
};

export default ResetPassword;
