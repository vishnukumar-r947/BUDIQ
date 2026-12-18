import { useEffect, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { ToolWorkbenchShell } from '../../components/tools/ToolWorkbenchShell';
import { SeverityBadge } from '../../components/common/UIPrimitives';
import { StateNotice } from '../../components/common/DialogsAndStates';
import { useProgress } from '../../context/ProgressContext';
import { useToast } from '../../context/ToastContext';
import { CODE_TOOLS_META } from '../../data/toolsData';
import { analyzeSecurity } from '../../services/aiService';
import type { SecurityFinding } from '../../types';

const meta = CODE_TOOLS_META.find((t) => t.id === 'security-guardian')!;

export default function SecurityGuardianPage() {
  const { recordToolReview } = useProgress();
  const { notify } = useToast();
  const [language, setLanguage] = useState(meta.defaultLanguage);
  const [code, setCode] = useState(meta.sampleCode);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [findings, setFindings] = useState<SecurityFinding[] | null>(null);
  const [providerLabel, setProviderLabel] = useState('');

  useEffect(() => {
    document.title = 'Security Guardian | BUDIQ';
  }, []);

  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    const res = await analyzeSecurity(code, language);
    setFindings(res.data);
    setProviderLabel(res.providerLabel);
    setIsAnalyzing(false);

    recordToolReview({
      toolId: 'security-guardian',
      toolName: meta.name,
      language,
      title: res.data[0]?.title || 'Security audit',
      summary: `Audited ${code.split('\n').length} lines (${res.data.length} advisory item(s)).`,
      severity: res.data[0]?.severity || 'low',
    });
    notify({ title: 'Security Audit Complete', message: `${res.data.length} finding(s) documented (+15 XP).`, kind: 'success' });
  };

  return (
    <ToolWorkbenchShell
      title={meta.name}
      subtitle={meta.shortDesc}
      icon={<ShieldCheck className="h-6 w-6" />}
      language={language}
      onLanguageChange={setLanguage}
      code={code}
      onCodeChange={setCode}
      sampleCode={meta.sampleCode}
      onAnalyze={handleAnalyze}
      isAnalyzing={isAnalyzing}
      analyzeLabel="Run Security Audit"
      providerNotice={providerLabel}
      resultsPanel={
        isAnalyzing ? (
          <StateNotice kind="loading" title="Auditing Sinks & Credentials" message="Scanning for injection vectors, XSS sinks, and exposed secrets…" />
        ) : !findings ? (
          <StateNotice kind="empty" title="Ready for Security Review" message="Click Run Security Audit to inspect CWE risks and secure coding guidance." />
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
              <h2 className="text-lg font-bold">Vulnerability Report ({findings.length})</h2>
              <span className="text-xs text-[var(--text-muted)]">{language}</span>
            </div>
            <ul className="space-y-4">
              {findings.map((item) => (
                <li key={item.id} className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-[#EAAA00]">
                      {item.cwe} · Line {item.line}
                    </span>
                    <SeverityBadge severity={item.severity} />
                  </div>
                  <h3 className="mt-1.5 text-sm font-bold">{item.title}</h3>
                  <p className="mt-2 text-xs text-[var(--text-secondary)]">
                    <strong>Risk:</strong> {item.riskExplanation}
                  </p>
                  <p className="mt-1.5 text-xs text-emerald-600 dark:text-emerald-300">
                    <strong>Secure Coding Practice:</strong> {item.securePractice}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        )
      }
    />
  );
}
