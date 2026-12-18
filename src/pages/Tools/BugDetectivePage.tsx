import { useEffect, useState } from 'react';
import { Bug } from 'lucide-react';
import { ToolWorkbenchShell } from '../../components/tools/ToolWorkbenchShell';
import { SeverityBadge } from '../../components/common/UIPrimitives';
import { StateNotice } from '../../components/common/DialogsAndStates';
import { useProgress } from '../../context/ProgressContext';
import { useToast } from '../../context/ToastContext';
import { CODE_TOOLS_META } from '../../data/toolsData';
import { analyzeBugs } from '../../services/aiService';
import type { BugFinding } from '../../types';

const meta = CODE_TOOLS_META.find((t) => t.id === 'bug-detective')!;

export default function BugDetectivePage() {
  const { recordToolReview } = useProgress();
  const { notify } = useToast();
  const [language, setLanguage] = useState(meta.defaultLanguage);
  const [code, setCode] = useState(meta.sampleCode);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [findings, setFindings] = useState<BugFinding[] | null>(null);
  const [providerLabel, setProviderLabel] = useState<string>('');

  useEffect(() => {
    document.title = 'Smart Bug Detective | BUDIQ';
  }, []);

  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    const res = await analyzeBugs(code, language);
    setFindings(res.data);
    setProviderLabel(res.providerLabel);
    setIsAnalyzing(false);

    recordToolReview({
      toolId: 'bug-detective',
      toolName: meta.name,
      language,
      title: res.data[0]?.title || 'Code bug scan',
      summary: `Found ${res.data.length} potential issue(s) across ${code.split('\n').length} lines.`,
      severity: res.data[0]?.severity || 'info',
    });
    notify({ title: 'Bug Scan Complete', message: `${res.data.length} finding(s) reported (+15 XP).`, kind: 'success' });
  };

  return (
    <ToolWorkbenchShell
      title={meta.name}
      subtitle={meta.shortDesc}
      icon={<Bug className="h-6 w-6" />}
      language={language}
      onLanguageChange={setLanguage}
      code={code}
      onCodeChange={setCode}
      sampleCode={meta.sampleCode}
      onAnalyze={handleAnalyze}
      isAnalyzing={isAnalyzing}
      analyzeLabel="Detect Bugs"
      providerNotice={providerLabel}
      resultsPanel={
        isAnalyzing ? (
          <StateNotice kind="loading" title="Tracing Control Flow & Boundaries" message="Inspecting AST patterns for logic and runtime errors…" />
        ) : !findings ? (
          <StateNotice kind="empty" title="Ready to Inspect Code" message="Click Detect Bugs to locate line errors, root causes, and sample failure inputs." />
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
              <h2 className="text-lg font-bold">Detected Bugs ({findings.length})</h2>
              <span className="text-xs text-[var(--text-muted)]">{language}</span>
            </div>
            <ul className="space-y-4">
              {findings.map((bug) => (
                <li key={bug.id} className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-[#EAAA00]">Line {bug.line}</span>
                    <SeverityBadge severity={bug.severity} />
                  </div>
                  <h3 className="mt-1.5 text-sm font-bold">{bug.title}</h3>
                  <p className="mt-2 text-xs text-[var(--text-secondary)]">
                    <strong>Root Cause:</strong> {bug.rootCause}
                  </p>
                  <p className="mt-1.5 text-xs text-emerald-600 dark:text-emerald-300">
                    <strong>Suggested Solution:</strong> {bug.suggestion}
                  </p>
                  <div className="mt-3 grid gap-2 rounded-xl bg-[var(--bg-elevated)] p-3 font-mono text-[11px] sm:grid-cols-2">
                    <div>
                      <span className="text-[var(--text-muted)]">Example Input:</span>
                      <p className="mt-0.5">{bug.exampleInput}</p>
                    </div>
                    <div>
                      <span className="text-[var(--text-muted)]">Observed Output:</span>
                      <p className="mt-0.5 text-rose-500 dark:text-rose-300">{bug.exampleOutput}</p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )
      }
    />
  );
}
