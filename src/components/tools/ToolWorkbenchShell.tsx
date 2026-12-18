import { type ReactNode } from 'react';
import { Info, Play, RotateCcw, ShieldAlert } from 'lucide-react';
import { Button } from '../common/UIPrimitives';
import { TOOL_LANGUAGES } from '../../data/toolsData';

interface ToolWorkbenchShellProps {
  title: string;
  subtitle: string;
  icon: ReactNode;
  language: string;
  onLanguageChange: (lang: string) => void;
  code: string;
  onCodeChange: (code: string) => void;
  sampleCode: string;
  onAnalyze: () => void;
  isAnalyzing: boolean;
  analyzeLabel?: string;
  extraInputs?: ReactNode;
  resultsPanel: ReactNode;
  providerNotice?: string;
}

export function ToolWorkbenchShell({
  title,
  subtitle,
  icon,
  language,
  onLanguageChange,
  code,
  onCodeChange,
  sampleCode,
  onAnalyze,
  isAnalyzing,
  analyzeLabel = 'Analyze Code',
  extraInputs,
  resultsPanel,
  providerNotice,
}: ToolWorkbenchShellProps) {
  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <header className="budiq-card rounded-3xl p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3.5">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#3A0F34] text-[#EAAA00]">
              {icon}
            </span>
            <div>
              <h1 className="text-2xl font-bold">{title}</h1>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">{subtitle}</p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 self-start rounded-full border border-[#EAAA00]/35 bg-[var(--accent-gold-bg)] px-3 py-1 text-xs font-semibold text-[#EAAA00]">
            <Info className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Demo Analyzer · Modular AI Layer</span>
          </span>
        </div>

        <div className="mt-4 flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3.5 py-2.5 text-xs text-[var(--text-secondary)]">
          <ShieldAlert className="h-4 w-4 shrink-0 text-[#EAAA00]" aria-hidden="true" />
          <span>
            {providerNotice ||
              'Submitted code is statically inspected in-browser for demo diagnostics and is never executed on the application server.'}
          </span>
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Editor Column */}
        <section className="budiq-card flex flex-col rounded-2xl p-5 lg:col-span-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-3.5">
            <div className="flex items-center gap-2">
              <label htmlFor="tool-language-select" className="text-xs font-semibold text-[var(--text-muted)]">
                Language
              </label>
              <select
                id="tool-language-select"
                value={language}
                onChange={(e) => onLanguageChange(e.target.value)}
                className="min-h-9 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-primary)] px-3 text-xs font-medium text-[var(--text-primary)]"
              >
                {TOOL_LANGUAGES.map((lang) => (
                  <option key={lang} value={lang}>
                    {lang}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() => onCodeChange(sampleCode)}
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Load Sample</span>
            </button>
          </div>

          {extraInputs && <div className="mt-4">{extraInputs}</div>}

          <div className="mt-4 flex-1">
            <label htmlFor="tool-code-editor" className="block text-xs font-semibold text-[var(--text-muted)]">
              Code Input Editor
            </label>
            <textarea
              id="tool-code-editor"
              value={code}
              onChange={(e) => onCodeChange(e.target.value)}
              spellCheck={false}
              rows={13}
              className="mt-2 w-full rounded-xl border border-[#DDE3E8]/15 bg-[#0e0b12] p-4 font-mono text-[13px] leading-relaxed text-[#DDE3E8]"
              style={{ colorScheme: 'dark' }}
              placeholder="Paste or type your code snippet here..."
            />
          </div>

          <div className="mt-4 flex items-center justify-between gap-3">
            <span className="text-xs text-[var(--text-muted)]">
              {code.split('\n').length} lines · {code.length} chars
            </span>
            <Button
              onClick={onAnalyze}
              loading={isAnalyzing}
              disabled={!code.trim()}
              icon={<Play className="h-4 w-4" />}
            >
              {analyzeLabel}
            </Button>
          </div>
        </section>

        {/* Results Column */}
        <section className="budiq-card rounded-2xl p-5 lg:col-span-6">{resultsPanel}</section>
      </div>
    </div>
  );
}
