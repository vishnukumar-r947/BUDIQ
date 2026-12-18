import { useEffect, useState } from 'react';
import { Languages } from 'lucide-react';
import { ToolWorkbenchShell } from '../../components/tools/ToolWorkbenchShell';
import { StateNotice } from '../../components/common/DialogsAndStates';
import { useProgress } from '../../context/ProgressContext';
import { useToast } from '../../context/ToastContext';
import { CODE_TOOLS_META } from '../../data/toolsData';
import { translateCodeLineByLine } from '../../services/aiService';
import type { TranslationLine } from '../../types';

const meta = CODE_TOOLS_META.find((t) => t.id === 'code-translator')!;

export default function CodeTranslatorPage() {
  const { recordToolReview } = useProgress();
  const { notify } = useToast();
  const [language, setLanguage] = useState(meta.defaultLanguage);
  const [code, setCode] = useState(meta.sampleCode);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<{ lines: TranslationLine[]; summary: string } | null>(null);
  const [providerLabel, setProviderLabel] = useState('');

  useEffect(() => {
    document.title = 'Code Translator | BUDIQ';
  }, []);

  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    const res = await translateCodeLineByLine(code, language);
    setResult(res.data);
    setProviderLabel(res.providerLabel);
    setIsAnalyzing(false);

    recordToolReview({
      toolId: 'code-translator',
      toolName: meta.name,
      language,
      title: `Line-by-line explanation (${res.data.lines.length} lines)`,
      summary: res.data.summary,
    });
    notify({ title: 'Translation Ready', message: 'Line-by-line beginner guide generated (+15 XP).', kind: 'success' });
  };

  return (
    <ToolWorkbenchShell
      title={meta.name}
      subtitle={meta.shortDesc}
      icon={<Languages className="h-6 w-6" />}
      language={language}
      onLanguageChange={setLanguage}
      code={code}
      onCodeChange={setCode}
      sampleCode={meta.sampleCode}
      onAnalyze={handleAnalyze}
      isAnalyzing={isAnalyzing}
      analyzeLabel="Explain Line by Line"
      providerNotice={providerLabel}
      resultsPanel={
        isAnalyzing ? (
          <StateNotice kind="loading" title="Translating Syntax to Plain English" message="Mapping variables, functions, conditions, and loops…" />
        ) : !result ? (
          <StateNotice kind="empty" title="Ready to Translate" message="Click Explain Line by Line to get a beginner-friendly walkthrough of every line." />
        ) : (
          <div className="space-y-4">
            <div className="rounded-2xl border border-[#EAAA00]/35 bg-[var(--accent-gold-bg)] p-4">
              <h2 className="text-xs font-bold tracking-wider text-[#EAAA00] uppercase">Complete Code Summary</h2>
              <p className="mt-1.5 text-sm leading-relaxed">{result.summary}</p>
            </div>

            <div className="space-y-2.5">
              <h2 className="text-sm font-bold">Line-by-Line Breakdown</h2>
              <ul className="max-h-[420px] space-y-2 overflow-y-auto pr-1">
                {result.lines.map((line) => (
                  <li
                    key={line.lineNumber}
                    className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-3 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono font-bold text-[#EAAA00]">Line {line.lineNumber}</span>
                      <span className="rounded-md bg-[var(--bg-elevated)] px-2 py-0.5 text-[10px] font-semibold uppercase">
                        {line.category}
                      </span>
                    </div>
                    <pre className="mt-1.5 overflow-x-auto rounded-lg bg-[#0e0b12] px-2.5 py-1.5 font-mono text-[12px] text-[#DDE3E8]">
                      <code>{line.code}</code>
                    </pre>
                    <p className="mt-1.5 leading-relaxed text-[var(--text-secondary)]">
                      {line.explanation}
                    </p>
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
