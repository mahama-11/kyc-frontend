
import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { Button } from '../components/UI';
import { AlertCircle, Clock } from 'lucide-react';
import { CONFIG } from '../services/config';
import { useI18n } from '../I18nContext';
import { useToast } from '../components/Toast';

export const Register: React.FC = () => {
  const { t } = useI18n();
  const authText = t.auth;
  const { register, isLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  
  const [formData, setFormData] = useState({ name: '', email: '', company: '', password: '' });
  const [error, setError] = useState('');
  const [isLimitReached, setIsLimitReached] = useState(false);
  const [isOAuthLoading, setIsOAuthLoading] = useState(false);

  useEffect(() => {
      // Check for OAuth error in URL
      const params = new URLSearchParams(location.search);
      const errorParam = params.get('error');
      if (errorParam) {
          let errorMessage = 'Authentication failed';
          if (errorParam === 'email_not_found') {
              errorMessage = 'Google account email not found. Please try again.';
          } else if (errorParam === 'user_creation_failed') {
              errorMessage = 'Failed to create your account. Please try again or contact support.';
          }
          toast.error(errorMessage);
          
          // Clean up the URL so it doesn't persist on refresh
          window.history.replaceState({}, document.title, location.pathname);
      }
  }, [location]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLimitReached(false);

    if (formData.email && formData.name && formData.password) {
      const result = await register(formData.name, formData.email, formData.password,formData.company);
      
      if (result.success) {
          // Since we now have auto-login, redirect to console
          navigate('/console', { replace: true });
      } else {
          // Check for daily limit error
          if (result.error && result.error.toLowerCase().includes('limit reached')) {
              setIsLimitReached(true);
              setError("Daily registration limit reached. Please try again tomorrow.");
          } else {
              setError(result.error || authText.register_failed);
          }
      }
    }
  };

  // Helper for text splitting that supports both EN/TH (?) and ZH (？)
  const parseAuthLink = (text: string) => {
      const parts = text.split(/[?？]/);
      if (parts.length >= 2) {
          return { prompt: parts[0], link: parts[1], sep: text.includes('？') ? '？' : '?' };
      }
      return { prompt: text, link: 'Log in', sep: '' };
  };

  const alreadyHaveAccount = parseAuthLink(authText.already_have_account);

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12 bg-slate-50 dark:bg-slate-900">
      <div className="max-w-md w-full space-y-8 bg-white dark:bg-slate-800 p-8 rounded-2xl shadow-xl border border-slate-100 dark:border-slate-700">
        <div className="text-center">
          <h2 className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-white">
            {authText.register_title}
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            {authText.register_subtitle}
          </p>
        </div>
        
        <form className="mt-8 space-y-4" onSubmit={handleSubmit}>
            {error && (
                <div className={`bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-900 text-red-600 dark:text-red-300 px-4 py-3 rounded-lg text-sm flex items-start gap-3`}>
                    {isLimitReached ? <Clock size={18} className="mt-0.5"/> : <AlertCircle size={18} className="mt-0.5" />}
                    <div>
                        <p className="font-bold">{isLimitReached ? "Registration Paused" : "Error"}</p>
                        <p className="opacity-90">{error}</p>
                    </div>
                </div>
            )}

            <div>
              <label htmlFor="name" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                {authText.name_placeholder}
              </label>
              <input
                id="name"
                name="full_name"
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                disabled={isLimitReached}
                className="block w-full px-3 py-3 border border-slate-300 dark:border-slate-600 rounded-lg text-slate-900 dark:text-white dark:bg-slate-900 focus:ring-primary-500 focus:border-primary-500 outline-none disabled:opacity-50"
              />
            </div>
            <div>
              <label htmlFor="company" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                {authText.company_placeholder}
              </label>
              <input
                id="company"
                name="company"
                type="text"
                value={formData.company}
                onChange={(e) => setFormData({...formData, company: e.target.value})}
                disabled={isLimitReached}
                className="block w-full px-3 py-3 border border-slate-300 dark:border-slate-600 rounded-lg text-slate-900 dark:text-white dark:bg-slate-900 focus:ring-primary-500 focus:border-primary-500 outline-none disabled:opacity-50"
              />
            </div>
            <div>
              <label htmlFor="email-address" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                {authText.email_placeholder}
              </label>
              <input
                id="email-address"
                name="email"
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                disabled={isLimitReached}
                className="block w-full px-3 py-3 border border-slate-300 dark:border-slate-600 rounded-lg text-slate-900 dark:text-white dark:bg-slate-900 focus:ring-primary-500 focus:border-primary-500 outline-none disabled:opacity-50"
              />
            </div>
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                {authText.password_placeholder}
              </label>
              <input
                id="password"
                name="password"
                type="password"
                required
                value={formData.password}
                onChange={(e) => setFormData({...formData, password: e.target.value})}
                disabled={isLimitReached}
                className="block w-full px-3 py-3 border border-slate-300 dark:border-slate-600 rounded-lg text-slate-900 dark:text-white dark:bg-slate-900 focus:ring-primary-500 focus:border-primary-500 outline-none disabled:opacity-50"
              />
            </div>

          <p className="text-xs text-slate-500 text-center mt-2">
            {authText.privacy_agreement}
          </p>

          <Button type="submit" className="w-full" isLoading={isLoading} disabled={isLimitReached}>
            {authText.register_title}
          </Button>
        </form>

        <div className="relative mt-6">
            <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-200 dark:border-slate-700" />
            </div>
            <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white dark:bg-slate-800 text-slate-500">Or continue with</span>
            </div>
        </div>

        <div className="mt-6">
            <button
                type="button"
                disabled={isOAuthLoading}
                onClick={(e) => {
                    e.preventDefault();
                    setIsOAuthLoading(true);
                    window.location.href = `${CONFIG.API_BASE_URL}/auth/google/login`;
                }}
                className={`w-full flex items-center justify-center gap-3 px-4 py-2.5 border border-slate-300 dark:border-slate-600 rounded-lg text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800 transition-colors font-medium shadow-sm ${isOAuthLoading ? 'opacity-70 cursor-not-allowed' : 'hover:bg-slate-50 dark:hover:bg-slate-700'}`}
            >
                {isOAuthLoading ? (
                    <div className="w-5 h-5 border-2 border-slate-300 border-t-primary-600 rounded-full animate-spin" />
                ) : (
                    <svg className="w-5 h-5" viewBox="0 0 24 24">
                        <path
                            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                            fill="#4285F4"
                        />
                        <path
                            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                            fill="#34A853"
                        />
                        <path
                            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                            fill="#FBBC05"
                        />
                        <path
                            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                            fill="#EA4335"
                        />
                    </svg>
                )}
                {isOAuthLoading ? 'Connecting to Google...' : 'Continue with Google'}
            </button>
        </div>
        
        <div className="text-center text-sm mt-6">
           <span className="text-slate-500">{alreadyHaveAccount.prompt}{alreadyHaveAccount.sep} </span>
           <Link to="/login" className="font-bold text-primary-600 hover:text-primary-500">{alreadyHaveAccount.link}</Link>
        </div>
      </div>
    </div>
  );
};
