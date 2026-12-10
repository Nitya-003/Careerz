import React, { useState } from 'react';
import { Briefcase, Mail, Lock, Eye, EyeOff, ArrowRight, Loader2, AlertCircle, User } from 'lucide-react';
import { useAuth } from '../../auth/useAuth';
import { ApiError } from '../../api';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const Login: React.FC = () => {
  const { login, register } = useAuth();
  const [isSignUp, setIsSignUp] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: ''
  });

  const validate = (): string | null => {
    const trimmedName = formData.name.trim();
    const trimmedEmail = formData.email.trim();

    if (isSignUp && !trimmedName) {
      return 'Please enter your full name.';
    }
    if (!trimmedEmail || !EMAIL_REGEX.test(trimmedEmail)) {
      return 'Please enter a valid email address.';
    }
    if (isSignUp && formData.password.length < 8) {
      return 'Password must be at least 8 characters long.';
    }
    if (!isSignUp && formData.password.length === 0) {
      return 'Please enter your password.';
    }
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setError(null);
    setSubmitting(true);

    try {
      if (isSignUp) {
        await register({
          name: formData.name.trim(),
          email: formData.email.trim(),
          password: formData.password,
        });
      } else {
        await login({
          email: formData.email.trim(),
          password: formData.password,
        });
      }
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.status === 409) {
          setError('That email is already registered. Try signing in.');
        } else if (err.status === 401) {
          setError('Invalid email or password.');
        } else {
          setError(err.message);
        }
      } else {
        setError('Unable to reach the server. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (error) setError(null);
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const toggleMode = () => {
    setIsSignUp((prev) => !prev);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-brand-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        {/* Logo and Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-brand-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-card">
            <Briefcase className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-4xl font-serif font-bold text-ink mb-2">Careerz</h1>
          <p className="text-slate-600 text-lg">A calm space to map your skills and next role</p>
        </div>

        {/* Login/Signup Form */}
        <div className="card p-8">
          <div className="text-center mb-6">
            <h2 className="text-2xl font-serif font-bold text-ink mb-2">
              {isSignUp ? 'Create your account' : 'Welcome back'}
            </h2>
            <p className="text-slate-600 text-sm">
              {isSignUp
                ? 'Set up your personal career workspace in under a minute.'
                : 'Sign in to pick up where you left off.'}
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-4 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-start gap-2.5"
            >
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {isSignUp && (
              <div>
                <label htmlFor="auth-name" className="block text-sm font-medium text-slate-700 mb-2">
                  Full Name
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
                  <input
                    id="auth-name"
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    disabled={submitting}
                    className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-xl text-ink focus:ring-2 focus:ring-brand-500 focus:border-brand-500 transition-colors duration-200 disabled:bg-slate-50"
                    placeholder="Enter your full name"
                    autoComplete="name"
                    required={isSignUp}
                  />
                </div>
              </div>
            )}

            <div>
              <label htmlFor="auth-email" className="block text-sm font-medium text-slate-700 mb-2">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
                <input
                  id="auth-email"
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  disabled={submitting}
                  className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-xl text-ink focus:ring-2 focus:ring-brand-500 focus:border-brand-500 transition-colors duration-200 disabled:bg-slate-50"
                  placeholder="Enter your email"
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            <div>
              <label htmlFor="auth-password" className="block text-sm font-medium text-slate-700 mb-2">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  disabled={submitting}
                  className="w-full pl-10 pr-12 py-3 border border-slate-300 rounded-xl text-ink focus:ring-2 focus:ring-brand-500 focus:border-brand-500 transition-colors duration-200 disabled:bg-slate-50"
                  placeholder={isSignUp ? 'At least 8 characters' : 'Enter your password'}
                  autoComplete={isSignUp ? 'new-password' : 'current-password'}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-500 hover:text-ink"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn-primary w-full py-3 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>{isSignUp ? 'Creating Account...' : 'Signing In...'}</span>
                </>
              ) : (
                <>
                  <span>{isSignUp ? 'Create Account' : 'Sign In'}</span>
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-slate-600">
              {isSignUp ? 'Already have an account?' : "Don't have an account?"}
              <button
                type="button"
                onClick={toggleMode}
                disabled={submitting}
                className="ml-1 text-brand-600 hover:text-brand-700 font-medium disabled:opacity-60"
              >
                {isSignUp ? 'Sign In' : 'Sign Up'}
              </button>
            </p>
          </div>
        </div>

        {/* Features */}
        <div className="mt-8 grid grid-cols-3 gap-4 text-center">
          <div className="card card-hover p-4">
            <div className="w-10 h-10 bg-brand-50 text-brand-600 rounded-xl flex items-center justify-center mx-auto mb-2">
              <Briefcase className="w-5 h-5" />
            </div>
            <p className="text-sm font-medium text-ink">Role Matching</p>
          </div>
          <div className="card card-hover p-4">
            <div className="w-10 h-10 bg-brand-50 text-brand-600 rounded-xl flex items-center justify-center mx-auto mb-2">
              <ArrowRight className="w-5 h-5" />
            </div>
            <p className="text-sm font-medium text-ink">Skill Tracking</p>
          </div>
          <div className="card card-hover p-4">
            <div className="w-10 h-10 bg-brand-50 text-brand-600 rounded-xl flex items-center justify-center mx-auto mb-2">
              <Eye className="w-5 h-5" />
            </div>
            <p className="text-sm font-medium text-ink">Skill Gap View</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
