import { useEffect, useState } from 'react';
import { Check, Wrench, X } from 'lucide-react';
import { ToolWorkbenchShell } from '../../components/tools/ToolWorkbenchShell';
import { Button, CodeBlock } from '../../components/common/UIPrimitives';
import { StateNotice } from '../../components/common/DialogsAndStates';
import { useProgress } from '../../context/ProgressContext';
import { useToast } from '../../context/ToastContext';
import { CODE_TOOLS_META } from '../../data/toolsData';
import { generateCodeRepair } from '../../services/aiService';
import type { CodeRepairProposal } from '../../types';

const meta = CODE_TOOLS_META.find((t) => t.id === 'code-repair')!;

export default function CodeRepairPage() {
  const { recordToolReview } = useProgress();
  const { notify } = useToast();
  const [language, setLanguage] = useState(meta.defaultLanguage);
  const [code, setCode] = useState(meta.sampleCode);
  const [errorDescription, setErrorDescription] = useState(
    'Array loop throws undefined at final iteration and uses loose equality'
  );
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [proposal, setProposal] = useState<CodeRepairProposal | null>(null);
  const [decision, setDecision] = useState<'pending' | 'accepted' | 'rejected'>('pending');
  const [providerLabel, setProviderLabel] = useState('');

  useEffect(() => {
    document.title = 'Smart Code Repair | BUDIQ';
  }, []);

  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    setDecision('pending');
    const res = await generateCodeRepair(code, errorDescription, language);
    setProposal(res.data);
    setProviderLabel(res.providerLabel);
    setIsAnalyzing(false);

    recordToolReview({
      toolId: 'code-repair',
      toolName: meta.name,
      language,
      title: 'Repair proposal generated (awaiting approval)',
      summary: `${res.data.changes.length} proposed change(s). Original code untouched until accepted.`,
    });
  };

  const handleAccept = () => {
    if (!proposal) return;
    setCode(proposal.proposedCode);
    setDecision('accepted');
    notify({
      title: 'Repair Accepted & Applied',
      message: 'Your editor code has been updated with your explicit approval.',
      kind: 'success',
    });
  };

  const handleReject = () => {
    setDecision('rejected');
    notify({
      title: 'Repair Rejected',
      message: 'Original code was preserved untouched.',
      kind: 'info',
    });
  };

  return (
    <ToolWorkbenchShell
      title={meta.name}
      subtitle={meta.shortDesc}
      icon={<Wrench className="h-6 w-6" />}
      language={language}
      onLanguageChange={setLanguage}
      code={code}
      onCodeChange={setCode}
      sampleCode={meta.sampleCode}
      onAnalyze={handleAnalyze}
      isAnalyzing={isAnalyzing}
      analyzeLabel="Propose Safe Repair"
      providerNotice={providerLabel}
      extraInputs={
        <div>
          <label htmlFor="repair-error-desc" className="block text-xs font-semibold text-[var(--text-muted)]">
            Describe the error or unexpected behavior
          </label>
          <input
            id="repair-error-desc"
            type="text"
            value={errorDescription}
            onChange={(e) => setErrorDescription(e.target.value)}
            className="mt-1.5 w-full min-h-10 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-primary)] px-3 text-sm"
            placeholder="e.g. Off-by-one loop crashes on last index"
          />
        </div>
      }
      resultsPanel={
        isAnalyzing ? (
          <StateNotice kind="loading" title="Synthesizing Diff Proposal" message="Computing minimal repair patch without touching your original code…" />
        ) : !proposal ? (
          <StateNotice
            kind="empty"
            title="Zero-Auto-Mutation Guarantee"
            message="BUDIQ never modifies your code silently. Click Propose Safe Repair to review changes and Accept or Reject them."
          />
        ) : (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
              <h2 className="text-lg font-bold">Proposed Repair</h2>
              <span className="rounded-full bg-[var(--bg-elevated)] px-2.5 py-1 text-xs font-semibold capitalize">
                Status: {decision}
              </span>
            </div>

            <ul className="space-y-2">
              {proposal.changes.map((c, idx) => (
                <li key={idx} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-3 text-xs">
                  <span className="font-mono font-bold text-[#EAAA00]">Line {c.line}:</span>{' '}
                  <span className="font-medium">{c.reason}</span>
                  <div className="mt-2 grid gap-1.5 font-mono text-[11px]">
                    <div className="rounded bg-rose-500/10 px-2 py-1 text-rose-500 dark:text-rose-300">
                      - {c.before}
                    </div>
                    <div className="rounded bg-emerald-500/10 px-2 py-1 text-emerald-600 dark:text-emerald-300">
                      + {c.after}
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <div className="grid gap-3">
              <CodeBlock code={proposal.originalCode} language={language} title="Original (Preserved)" />
              <CodeBlock code={proposal.proposedCode} language={language} title="Proposed Fix" />
            </div>

            <div className="flex flex-wrap gap-3 border-t border-[var(--border-subtle)] pt-4">
              <Button
                onClick={handleAccept}
                disabled={decision === 'accepted'}
                icon={<Check className="h-4 w-4" />}
              >
                {decision === 'accepted' ? 'Fix Applied' : 'Accept Proposed Fix'}
              </Button>
              <Button
                variant="outline"
                onClick={handleReject}
                disabled={decision === 'rejected'}
                icon={<X className="h-4 w-4" />}
              >
                {decision === 'rejected' ? 'Rejected' : 'Reject Fix'}
              </Button>
            </div>
          </div>
        )
      }
    />
  );
}
