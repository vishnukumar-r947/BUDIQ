import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, Info, Sparkles } from 'lucide-react';
import { BudiqLogo } from '../../components/common/BudiqLogo';
import { Button } from '../../components/common/UIPrimitives';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function SignupPage() {
  const navigate = useNavigate();
  const { signupWithEmail, loginWithGoogle, enterDemoSession, firebaseReady, isLoading, isAuthenticated } =
    useAuth();
  const { notify } = useToast();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const nameRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    document.title = 'Create Account | BUDIQ';
    if (isAuthenticated) {
      navigate('/dashboard', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const validateAll = () => {
    const next: Record<string, string | undefined> = {};
    if (!name.trim() || name.trim().length < 2) next.name = 'Enter your full name (at least 2 characters).';
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
      next.email = 'Enter a valid email address.';
    if (password.length < 8) next.password = 'Password must be at least 8 characters.';
    else if (!/[A-Za-z]/.test(password) || !/\d/.test(password))
      next.password = 'Include at least one letter and one number.';
    if (confirmPassword !== password) next.confirmPassword = 'Passwords do not match.';
    if (!acceptedTerms) next.terms = 'Please accept the Terms of Service and Privacy Policy.';
    return next;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateAll();
    if (Object.values(validation).some(Boolean)) {
      setErrors(validation);
      nameRef.current?.focus();
      return;
    }

    const res = await signupWithEmail(name, email, password);
    if (res.ok) {
      notify({ title: 'Account Created (Demo Mode)', message: 'Launching BUDIQ intro…', kind: 'success' });
      navigate('/dashboard');
    } else {
      setErrors({ form: res.error });
    }
  };

  const handleGoogleSignup = async () => {
    const res = await loginWithGoogle();
    if (res.ok) {
      notify({ title: 'Google Account Connected', message: 'Launching BUDIQ intro…', kind: 'success' });
      navigate('/dashboard');
    } else {
      setErrors((prev) => ({ ...prev, form: res.error }));
    }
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
          <BudiqLogo variant="primary" size="md" />
          <h1 className="mt-5 text-2xl font-bold">Create your BUDIQ account</h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Start mastering 8 languages and 6 AI Code Intelligence workflows.
          </p>

          {!firebaseReady && (
            <div className="mt-4 rounded-xl border border-[#EAAA00]/35 bg-[var(--accent-gold-bg)] p-3 text-xs">
              <div className="flex items-start gap-2">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#EAAA00]" aria-hidden="true" />
                <span>
                  Firebase OAuth keys are not set in <code>.env</code>. Email signup runs in clearly
                  labelled frontend Demo Mode.
                </span>
              </div>
            </div>
          )}

          {errors.form && (
            <div
              role="alert"
              className="mt-4 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-500 dark:text-rose-300"
            >
              {errors.form}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
            <div>
              <label htmlFor="signup-name" className="block text-sm font-medium">
                Full name <span aria-hidden="true" className="text-[#EAAA00]">*</span>
              </label>
              <input
                ref={nameRef}
                id="signup-name"
                name="name"
                type="text"
                autoComplete="name"
                required
                value={name}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? 'signup-name-err' : undefined}
                onChange={(e) => {
                  setName(e.target.value);
                  if (errors.name) setErrors((p) => ({ ...p, name: undefined }));
                }}
                className="mt-1.5 w-full min-h-12 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-primary)] px-3.5 text-base"
                placeholder="Priya Sharma"
              />
              {errors.name && (
                <p id="signup-name-err" role="alert" className="mt-1 text-xs text-rose-500">
                  {errors.name}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="signup-email" className="block text-sm font-medium">
                Email address <span aria-hidden="true" className="text-[#EAAA00]">*</span>
              </label>
              <input
                id="signup-email"
                name="email"
                type="email"
                autoComplete="email"
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                required
                value={email}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? 'signup-email-err' : undefined}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) setErrors((p) => ({ ...p, email: undefined }));
                }}
                className="mt-1.5 w-full min-h-12 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-primary)] px-3.5 text-base"
                placeholder="priya@domain.com"
              />
              {errors.email && (
                <p id="signup-email-err" role="alert" className="mt-1 text-xs text-rose-500">
                  {errors.email}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="signup-password" className="block text-sm font-medium">
                Password <span aria-hidden="true" className="text-[#EAAA00]">*</span>
              </label>
              <span id="signup-pw-hint" className="text-xs text-[var(--text-muted)]">
                8+ characters with letters and numbers.
              </span>
              <div className="relative mt-1.5">
                <input
                  id="signup-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  minLength={8}
                  required
                  value={password}
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={errors.password ? 'signup-pw-err signup-pw-hint' : 'signup-pw-hint'}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password) setErrors((p) => ({ ...p, password: undefined }));
                  }}
                  className="w-full min-h-12 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-primary)] pr-12 pl-3.5 text-base"
                />
                <button
                  type="button"
                  aria-pressed={showPassword}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute top-1/2 right-2 -translate-y-1/2 rounded-lg p-2 text-[var(--text-muted)] cursor-pointer"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && (
                <p id="signup-pw-err" role="alert" className="mt-1 text-xs text-rose-500">
                  {errors.password}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="signup-confirm" className="block text-sm font-medium">
                Confirm password <span aria-hidden="true" className="text-[#EAAA00]">*</span>
              </label>
              <input
                id="signup-confirm"
                name="confirmPassword"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                required
                value={confirmPassword}
                aria-invalid={Boolean(errors.confirmPassword)}
                aria-describedby={errors.confirmPassword ? 'signup-confirm-err' : undefined}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  if (errors.confirmPassword) setErrors((p) => ({ ...p, confirmPassword: undefined }));
                }}
                className="mt-1.5 w-full min-h-12 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-primary)] px-3.5 text-base"
              />
              {errors.confirmPassword && (
                <p id="signup-confirm-err" role="alert" className="mt-1 text-xs text-rose-500">
                  {errors.confirmPassword}
                </p>
              )}
            </div>

            <div>
              <div className="flex items-start gap-2.5">
                <input
                  id="signup-terms"
                  type="checkbox"
                  checked={acceptedTerms}
                  onChange={(e) => {
                    setAcceptedTerms(e.target.checked);
                    if (errors.terms) setErrors((p) => ({ ...p, terms: undefined }));
                  }}
                  className="mt-1 h-4 w-4 rounded"
                />
                <label htmlFor="signup-terms" className="text-xs leading-relaxed text-[var(--text-secondary)]">
                  I agree to the BUDIQ Terms of Service and Privacy Policy (including safe non-executing demo analysis).
                </label>
              </div>
              {errors.terms && (
                <p role="alert" className="mt-1 text-xs text-rose-500">
                  {errors.terms}
                </p>
              )}
            </div>

            <Button type="submit" loading={isLoading} className="w-full" size="lg">
              Create Account
            </Button>
          </form>

          <div className="my-5 flex items-center gap-3 text-xs text-[var(--text-muted)]">
            <span className="h-px flex-1 bg-[var(--border-subtle)]" />
            <span>OR</span>
            <span className="h-px flex-1 bg-[var(--border-subtle)]" />
          </div>

          <div className="space-y-2.5">
            <Button variant="outline" size="lg" className="w-full" onClick={handleGoogleSignup}>
              Sign up with Google {!firebaseReady ? '(Config Required)' : ''}
            </Button>
            <Button
              variant="secondary"
              size="md"
              className="w-full"
              icon={<Sparkles className="h-4 w-4 text-[#EAAA00]" />}
              onClick={() => {
                enterDemoSession(name.trim() || 'Aarav Mehta');
                navigate('/dashboard');
              }}
            >
              Try Demo Workspace
            </Button>
          </div>

          <p className="mt-6 text-center text-sm text-[var(--text-secondary)]">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-[#EAAA00] hover:underline">
              Sign in
            </Link>
          </p>
        </main>
      </div>
    </div>
  );
}
