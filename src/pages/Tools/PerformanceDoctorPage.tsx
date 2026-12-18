import { useEffect, useState } from 'react';
import { Gauge } from 'lucide-react';
import { ToolWorkbenchShell } from '../../components/tools/ToolWorkbenchShell';
import { CodeBlock, SeverityBadge } from '../../components/common/UIPrimitives';
import { StateNotice } from '../../components/common/DialogsAndStates';
import { useProgress } from '../../context/ProgressContext';
import { useToast } from '../../context/ToastContext';
import { CODE_TOOLS_META } from '../../data/toolsData';
import { analyzePerformance } from '../../services/aiService';
import type { PerformanceReport } from '../../types';

const meta = CODE_TOOLS_META.find((t) => t.id === 'performance-doctor')!;

export default function PerformanceDoctorPage() {
  const { recordToolReview } = useProgress();
  const { notify } = useToast();
  const [language, setLanguage] = useState(meta.defaultLanguage);
  const [code, setCode] = useState(meta.sampleCode);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [report, setReport] = useState<PerformanceReport | null>(null);
  const [providerLabel, setProviderLabel] = useState('');

  useEffect(() => {
    document.title = 'Performance Doctor | BUDIQ';
  }, []);

  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    const res = await analyzePerformance(code, language);
    setReport(res.data);
    setProviderLabel(res.providerLabel);
    setIsAnalyzing(false);

    recordToolReview({
      toolId: 'performance-doctor',
      toolName: meta.name,
      language,
      title: `Complexity estimate: ${res.data.timeComplexity}`,
      summary: `Space ${res.data.spaceComplexity} · ${res.data.bottlenecks.length} bottleneck(s) inspected.`,
      severity: res.data.bottlenecks[0]?.impact || 'low',
    });
    notify({ title: 'Performance Profile Ready', message: `Estimated complexity: ${res.data.timeComplexity} (+15 XP).`, kind: 'success' });
  };

  return (
    <ToolWorkbenchShell
      title={meta.name}
      subtitle={meta.shortDesc}
      icon={<Gauge className="h-6 w-6" />}
      language={language}
      onLanguageChange={setLanguage}
      code={code}
      onCodeChange={setCode}
      sampleCode={meta.sampleCode}
      onAnalyze={handleAnalyze}
      isAnalyzing={isAnalyzing}
      analyzeLabel="Profile Complexity"
      providerNotice={providerLabel}
      resultsPanel={
        isAnalyzing ? (
          <StateNotice kind="loading" title="Estimating Time & Space Complexity" message="Inspecting loop nesting, allocations, and lookup structures…" />
        ) : !report ? (
          <StateNotice kind="empty" title="Ready for Performance Analysis" message="Click Profile Complexity to view Big-O estimates and optimization comparisons." />
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-2.5">
              <div className="rounded-xl bg-[var(--bg-primary)] p-3 border border-[var(--border-subtle)]">
                <span className="text-[11px] text-[var(--text-muted)]">Time</span>
                <p className="mt-0.5 font-mono text-sm font-bold text-[#EAAA00]">{report.timeComplexity}</p>
              </div>
              <div className="rounded-xl bg-[var(--bg-primary)] p-3 border border-[var(--border-subtle)]">
                <span className="text-[11px] text-[var(--text-muted)]">Space</span>
                <p className="mt-0.5 font-mono text-sm font-bold">{report.spaceComplexity}</p>
              </div>
              <div className="rounded-xl bg-[var(--bg-primary)] p-3 border border-[var(--border-subtle)]">
                <span className="text-[11px] text-[var(--text-muted)]">Potential Gain</span>
                <p className="mt-0.5 text-xs font-semibold text-emerald-500">{report.estimatedSpeedup}</p>
              </div>
            </div>

            <div>
              <h2 className="text-sm font-bold">Identified Bottlenecks</h2>
              <ul className="mt-2 space-y-2.5">
                {report.bottlenecks.map((b) => (
                  <li key={b.id} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-3.5 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[#EAAA00]">Line {b.line}</span>
                      <SeverityBadge severity={b.impact} />
                    </div>
                    <p className="mt-1 font-semibold">{b.issue}</p>
                    <p className="mt-1 text-[var(--text-secondary)]">{b.recommendation}</p>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-3">
              <h2 className="text-sm font-bold">Before / After Comparison</h2>
              <CodeBlock code={report.beforeSnippet} language={language} title="Before" />
              <CodeBlock code={report.afterSnippet} language={language} title="After (Recommended)" />
            </div>
          </div>
        )
      }
    />
  );
}
