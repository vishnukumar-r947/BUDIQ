import { Check, Copy } from 'lucide-react';
import { useState, type ReactNode } from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  icon?: ReactNode;
}

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  icon,
  children,
  className = '',
  type = 'button',
  disabled,
  ...props
}: ButtonProps) {
  const sizes = {
    sm: 'min-h-9 px-3 py-1.5 text-xs gap-1.5',
    md: 'min-h-11 px-4 py-2.5 text-sm gap-2',
    lg: 'min-h-12 px-6 py-3 text-base gap-2.5',
  };

  const variants = {
    primary:
      'bg-[#EAAA00] text-[#100D13] font-semibold hover:bg-[#f4b91a] active:scale-[0.99] shadow-sm',
    secondary:
      'bg-[#3A0F34] text-[#DDE3E8] font-medium hover:bg-[#4e1746] border border-[#DDE3E8]/15',
    outline:
      'bg-transparent text-[var(--text-primary)] font-medium border border-[var(--border-strong)] hover:bg-[var(--bg-elevated)]',
    ghost:
      'bg-transparent text-[var(--text-secondary)] font-medium hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]',
    danger:
      'bg-rose-600 text-white font-semibold hover:bg-rose-700',
  };

  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center rounded-xl transition-all duration-150 cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed ${sizes[size]} ${variants[variant]} ${className}`}
      {...props}
    >
      {loading ? (
        <span
          className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
          aria-hidden="true"
        />
      ) : (
        icon
      )}
      <span>{children}</span>
    </button>
  );
}

export function SeverityBadge({
  severity,
}: {
  severity: 'critical' | 'high' | 'medium' | 'low' | 'info';
}) {
  const styles = {
    critical: 'bg-rose-500/15 text-rose-500 dark:text-rose-300 border-rose-500/35',
    high: 'bg-orange-500/15 text-orange-600 dark:text-orange-300 border-orange-500/35',
    medium: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/35',
    low: 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/35',
    info: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/35',
  };

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider ${styles[severity]}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
      {severity}
    </span>
  );
}

export function CodeBlock({
  code,
  language = 'text',
  title,
  className = '',
}: {
  code: string;
  language?: string;
  title?: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard may be unavailable in restricted contexts
    }
  };

  return (
    <div
      className={`overflow-hidden rounded-xl border border-[#DDE3E8]/15 bg-[#0e0b12] text-[#DDE3E8] ${className}`}
      style={{ colorScheme: 'dark' }}
    >
      <div className="flex items-center justify-between border-b border-[#DDE3E8]/10 bg-[#17121d] px-3.5 py-2 text-xs">
        <span className="font-mono uppercase tracking-wider text-[#DDE3E8]/70">
          {title ? `${title} · ${language}` : language}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          aria-label={copied ? 'Copied code to clipboard' : 'Copy code to clipboard'}
          className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium text-[#DDE3E8]/80 hover:bg-[#DDE3E8]/10 hover:text-white cursor-pointer"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-[#EAAA00]" /> : <Copy className="h-3.5 w-3.5" />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      <pre className="overflow-x-auto p-4 text-[13px] leading-relaxed font-mono text-[#DDE3E8]">
        <code>{code}</code>
      </pre>
    </div>
  );
}
