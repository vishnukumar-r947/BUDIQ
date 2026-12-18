import { useEffect, useState } from 'react';
import { Activity, CheckCircle2 } from 'lucide-react';
import { ToolWorkbenchShell } from '../../components/tools/ToolWorkbenchShell';
import { StateNotice } from '../../components/common/DialogsAndStates';
import { useProgress } from '../../context/ProgressContext';
import { useToast } from '../../context/ToastContext';
import { CODE_TOOLS_META } from '../../data/toolsData';
import { scoreCodeHealth } from '../../services/aiService';
import type { CodeHealthReport } from '../../types';

const meta = CODE_TOOLS_META.find((t) => t.id === 'code-health')!;

export default function CodeHealthPage() {
  const { recordToolReview } = useProgress();
  const { notify } = useToast();
  const [language, setLanguage] = useState(meta.defaultLanguage);
  const [code, setCode] = useState(meta.sampleCode);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [report, setReport] = useState<CodeHealthReport | null>(null);
  const [providerLabel, setProviderLabel] = useState('');

  useEffect(() => {
    document.title = 'Code Health Score | BUDIQ';
  }, []);

  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    const res = await scoreCodeHealth(code, language);
    setReport(res.data);
    setProviderLabel(res.providerLabel);
    setIsAnalyzing(false);

    recordToolReview({
      toolId: 'code-health',
      toolName: meta.name,
      language,
      title: `Code Health Score: ${res.data.overallScore}/100`,
      summary: res.data.summary,
      score: res.data.overallScore,
    });
    notify({ title: 'Code Health Scored', message: `Overall score: ${res.data.overallScore}/100 (+15 XP).`, kind: 'success' });
  };

  return (
    <ToolWorkbenchShell
      title={meta.name}
      subtitle={meta.shortDesc}
      icon={<Activity className="h-6 w-6" />}
      language={language}
      onLanguageChange={setLanguage}
      code={code}
      onCodeChange={setCode}
      sampleCode={meta.sampleCode}
      onAnalyze={handleAnalyze}
      isAnalyzing={isAnalyzing}
      analyzeLabel="Calculate Health Score"
      providerNotice={providerLabel}
      resultsPanel={
        isAnalyzing ? (
          <StateNotice kind="loading" title="Evaluating Code Quality Pillars" message="Measuring readability, maintainability, security, and performance…" />
        ) : !report ? (
          <StateNotice kind="empty" title="Ready for Health Scorecard" message="Click Calculate Health Score to view the 4-pillar quality breakdown." />
        ) : (
          <div className="space-y-5">
            <div className="flex items-center justify-between rounded-2xl border border-[#EAAA00]/35 bg-[#3A0F34] p-5 text-[#DDE3E8]">
              <div>
                <p className="text-xs font-bold tracking-wider text-[#EAAA00] uppercase">Overall Quality Score</p>
                <p className="mt-1 text-xs text-[#DDE3E8]/80">{report.summary}</p>
              </div>
              <div className="text-right">
                <span className="font-display text-4xl font-bold text-[#EAAA00]">{report.overallScore}</span>
                <span className="text-xs text-[#DDE3E8]/70"> / 100</span>
              </div>
            </div>

            <div className="space-y-3">
              {[
                { label: 'Readability', score: report.readability },
                { label: 'Maintainability', score: report.maintainability },
                { label: 'Security', score: report.security },
                { label: 'Performance', score: report.performance },
              ].map((pillar) => (
                <div key={pillar.label}>
                  <div className="flex justify-between text-xs font-semibold">
                    <span>{pillar.label}</span>
                    <span>{pillar.score}/100</span>
                  </div>
                  <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-[var(--bg-elevated)]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#3A0F34] to-[#EAAA00]"
                      style={{ width: `${pillar.score}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-4">
              <h2 className="text-sm font-bold">Structure &amp; Engineering Feedback</h2>
              <ul className="mt-3 space-y-2 text-xs text-[var(--text-secondary)]">
                {report.structureFeedback.map((fb, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#EAAA00]" aria-hidden="true" />
                    <span>{fb}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )
      }
    />
  );
}
