import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { BudiqLogo } from '../../components/common/BudiqLogo';
import { Button } from '../../components/common/UIPrimitives';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    document.title = 'Reset Password | BUDIQ';
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    setError('');
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] flex flex-col justify-center px-4 py-10 sm:px-6">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-6 flex items-center justify-between">
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--text-secondary)] hover:text-[#EAAA00]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Login</span>
          </Link>
          <BudiqLogo variant="icon" size="sm" />
        </div>

        <main className="budiq-card rounded-3xl p-6 sm:p-8">
          <BudiqLogo variant="primary" size="md" />
          <h1 className="mt-5 text-2xl font-bold">Reset your password</h1>

          {submitted ? (
            <div role="status" className="mt-5 rounded-2xl border border-emerald-500/35 bg-emerald-500/10 p-5">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-500" aria-hidden="true" />
                <div className="text-sm">
                  <p className="font-semibold">Demo Reset Instructions Ready</p>
                  <p className="mt-1 text-[var(--text-secondary)]">
                    In production with Firebase / Express auth connected, a password reset link
                    would be sent to <strong>{email}</strong>.
                  </p>
                </div>
              </div>
              <Link to="/login" className="mt-5 block">
                <Button className="w-full">Return to Login</Button>
              </Link>
            </div>
          ) : (
            <>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">
                Enter your email address and we will prepare password recovery instructions.
              </p>
              <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
                <div>
                  <label htmlFor="reset-email" className="block text-sm font-medium">
                    Email address
                  </label>
                  <input
                    id="reset-email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    aria-invalid={Boolean(error)}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (error) setError('');
                    }}
                    className="mt-1.5 w-full min-h-12 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-primary)] px-3.5 text-base"
                    placeholder="you@domain.com"
                  />
                  {error && (
                    <p role="alert" className="mt-1 text-xs text-rose-500">
                      {error}
                    </p>
                  )}
                </div>
                <Button type="submit" className="w-full" size="lg">
                  Send Reset Link
                </Button>
              </form>
            </>
          )}
        </main>
      </div>
    </div>
  );
}
