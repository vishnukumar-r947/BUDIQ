import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, Info, Sparkles } from 'lucide-react';
import { BudiqLogo } from '../../components/common/BudiqLogo';
import { Button } from '../../components/common/UIPrimitives';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function LoginPage() {
  const navigate = useNavigate();
  const { loginWithEmail, loginWithGoogle, enterDemoSession, firebaseReady, isLoading, isAuthenticated } =
    useAuth();
  const { notify } = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [touched, setTouched] = useState<{ email?: boolean; password?: boolean }>({});
  const [errors, setErrors] = useState<{ email?: string; password?: string; form?: string }>({});
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    document.title = 'Log In | BUDIQ';
    if (isAuthenticated) {
      navigate('/dashboard', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const validateField = (field: 'email' | 'password', val: string) => {
    if (field === 'email') {
      if (!val.trim()) return 'Email address is required.';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim())) return 'Enter a valid email address.';
    }
    if (field === 'password') {
      if (!val) return 'Password is required.';
      if (val.length < 6) return 'Password must be at least 6 characters.';
    }
    return undefined;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const emailErr = validateField('email', email);
    const pwErr = validateField('password', password);
    setTouched({ email: true, password: true });

    if (emailErr || pwErr) {
      setErrors({ email: emailErr, password: pwErr });
      if (emailErr) emailRef.current?.focus();
      else if (pwErr) passwordRef.current?.focus();
      return;
    }

    const res = await loginWithEmail(email, password, remember);
    if (res.ok) {
      notify({ title: 'Welcome back to BUDIQ', message: 'Signed in via Demo Email Session.', kind: 'success' });
      navigate('/dashboard');
    } else {
      setErrors({ form: res.error || 'Unable to sign in.' });
    }
  };

  const handleGoogleLogin = async () => {
    setErrors((prev) => ({ ...prev, form: undefined }));
    const res = await loginWithGoogle();
    if (res.ok) {
      notify({ title: 'Google Sign-In Complete', message: 'Welcome to BUDIQ.', kind: 'success' });
      navigate('/dashboard');
    } else {
      setErrors((prev) => ({ ...prev, form: res.error }));
    }
  };

  const handleDemoMode = () => {
    enterDemoSession('Aarav Mehta');
    notify({ title: 'Demo Workspace Active', message: 'Exploring BUDIQ with realistic demo data.', kind: 'info' });
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] flex flex-col justify-center px-4 py-10 sm:px-6">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-6 flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--text-secondary)] hover:text-[#EAAA00]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Home</span>
          </Link>
          <BudiqLogo variant="icon" size="sm" />
        </div>

        <main className="budiq-card rounded-3xl p-6 sm:p-8">
          <div className="mb-6">
            <BudiqLogo variant="primary" size="md" />
            <h1 className="mt-5 text-2xl font-bold">Sign in to BUDIQ</h1>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Continue your Code Intelligence reviews and Academy streak.
            </p>
          </div>

          {!firebaseReady && (
            <div className="mb-5 rounded-xl border border-[#EAAA00]/35 bg-[var(--accent-gold-bg)] p-3.5 text-xs leading-relaxed">
              <div className="flex items-start gap-2">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#EAAA00]" aria-hidden="true" />
                <div>
                  <p className="font-semibold">Firebase Google OAuth not configured in .env</p>
                  <p className="mt-0.5 text-[var(--text-secondary)]">
                    Add <code>VITE_FIREBASE_*</code> variables to enable live Google Sign-In, or use
                    Email / Demo Mode below to explore the full frontend.
                  </p>
                </div>
              </div>
            </div>
          )}

          {errors.form && (
            <div
              role="alert"
              className="mb-5 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3.5 text-xs text-rose-500 dark:text-rose-300"
            >
              {errors.form}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label htmlFor="login-email" className="block text-sm font-medium">
                Email address <span aria-hidden="true" className="text-[#EAAA00]">*</span>
              </label>
              <input
                ref={emailRef}
                id="login-email"
                name="email"
                type="email"
                autoComplete="email"
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                required
                value={email}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? 'login-email-err' : undefined}
                onChange={(e) => {
                  const val = e.target.value;
                  setEmail(val);
                  if (errors.email) setErrors((prev) => ({ ...prev, email: validateField('email', val) }));
                }}
                onBlur={() => {
                  setTouched((t) => ({ ...t, email: true }));
                  setErrors((prev) => ({ ...prev, email: validateField('email', email) }));
                }}
                className="mt-1.5 w-full min-h-12 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-primary)] px-3.5 text-base text-[var(--text-primary)]"
                placeholder="you@domain.com"
              />
              {touched.email && errors.email && (
                <p id="login-email-err" className="mt-1 text-xs text-rose-500" role="alert">
                  {errors.email}
                </p>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label htmlFor="login-password" className="block text-sm font-medium">
                  Password <span aria-hidden="true" className="text-[#EAAA00]">*</span>
                </label>
                <Link to="/forgot-password" className="text-xs font-medium text-[#EAAA00] hover:underline">
                  Forgot password?
                </Link>
              </div>
              <div className="relative mt-1.5">
                <input
                  ref={passwordRef}
                  id="login-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  minLength={6}
                  value={password}
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={errors.password ? 'login-pw-err' : undefined}
                  onChange={(e) => {
                    const val = e.target.value;
                    setPassword(val);
                    if (errors.password) {
                      setErrors((prev) => ({ ...prev, password: validateField('password', val) }));
                    }
                  }}
                  onBlur={() => {
                    setTouched((t) => ({ ...t, password: true }));
                    setErrors((prev) => ({ ...prev, password: validateField('password', password) }));
                  }}
                  className="w-full min-h-12 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-primary)] pr-12 pl-3.5 text-base text-[var(--text-primary)]"
                  placeholder="Minimum 6 characters"
                />
                <button
                  type="button"
                  aria-pressed={showPassword}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute top-1/2 right-2 -translate-y-1/2 rounded-lg p-2 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {touched.password && errors.password && (
                <p id="login-pw-err" className="mt-1 text-xs text-rose-500" role="alert">
                  {errors.password}
                </p>
              )}
            </div>

            <div className="flex items-center gap-2.5">
              <input
                id="remember-me"
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="h-4 w-4 rounded"
              />
              <label htmlFor="remember-me" className="text-sm text-[var(--text-secondary)]">
                Remember me on this device
              </label>
            </div>

            <Button type="submit" loading={isLoading} className="w-full" size="lg">
              Sign In
            </Button>
          </form>

          <div className="my-5 flex items-center gap-3 text-xs text-[var(--text-muted)]">
            <span className="h-px flex-1 bg-[var(--border-subtle)]" />
            <span>OR</span>
            <span className="h-px flex-1 bg-[var(--border-subtle)]" />
          </div>

          <div className="space-y-2.5">
            <Button
              variant="outline"
              size="lg"
              className="w-full"
              loading={isLoading}
              onClick={handleGoogleLogin}
            >
              Continue with Google {!firebaseReady ? '(Config Required)' : ''}
            </Button>
            <Button
              variant="secondary"
              size="md"
              className="w-full"
              icon={<Sparkles className="h-4 w-4 text-[#EAAA00]" />}
              onClick={handleDemoMode}
            >
              Enter Instant Demo Workspace
            </Button>
          </div>

          <p className="mt-6 text-center text-sm text-[var(--text-secondary)]">
            New to BUDIQ?{' '}
            <Link to="/signup" className="font-semibold text-[#EAAA00] hover:underline">
              Create an account
            </Link>
          </p>
        </main>
      </div>
    </div>
  );
}
