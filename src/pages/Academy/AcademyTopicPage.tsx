import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Code2,
  Compass,
  HelpCircle,
  Lightbulb,
  Sparkles,
} from 'lucide-react';
import { Button, CodeBlock } from '../../components/common/UIPrimitives';
import { StateNotice } from '../../components/common/DialogsAndStates';
import { useProgress } from '../../context/ProgressContext';
import { useToast } from '../../context/ToastContext';
import { getCourseByLanguage, getTopicByIds } from '../../data/academyData';

const STAGES = [
  { id: 'learn', label: '1. Learn', icon: BookOpen },
  { id: 'explore', label: '2. Explore', icon: Compass },
  { id: 'practice', label: '3. Practice', icon: Code2 },
  { id: 'questions', label: '4. Topic Questions', icon: HelpCircle },
  { id: 'challenges', label: '5. Challenges', icon: Sparkles },
  { id: 'assessment', label: '6. Assessment', icon: ClipboardCheck },
  { id: 'evaluation', label: '7. Evaluation', icon: Award },
] as const;

type StageId = (typeof STAGES)[number]['id'];

export default function AcademyTopicPage() {
  const { language = '', topic: topicId = '' } = useParams();
  const course = getCourseByLanguage(language);
  const topic = getTopicByIds(language, topicId);
  const { topicProgress, recordTopicActivity } = useProgress();
  const { notify } = useToast();

  const [stage, setStage] = useState<StageId>('learn');
  const [practiceSelections, setPracticeSelections] = useState<Record<string, string>>({});
  const [practiceChecked, setPracticeChecked] = useState<Record<string, boolean>>({});
  const [showHint, setShowHint] = useState<Record<string, boolean>>({});
  const [questionSelections, setQuestionSelections] = useState<Record<string, number>>({});
  const [questionSubmitted, setQuestionSubmitted] = useState<Record<string, boolean>>({});
  const [challengeCode, setChallengeCode] = useState<Record<string, string>>({});
  const [challengeResult, setChallengeResult] = useState<Record<string, 'pass' | 'retry'>>({});
  const [showSolution, setShowSolution] = useState<Record<string, boolean>>({});
  const [assessmentAnswers, setAssessmentAnswers] = useState<Record<string, string>>({});
  const [lastEval, setLastEval] = useState<{
    score: number;
    correct: number;
    total: number;
    weakConcepts: string[];
  } | null>(null);

  useEffect(() => {
    document.title = topic ? `${topic.title} (${course?.name}) | BUDIQ` : 'Topic Not Found | BUDIQ';
  }, [course?.name, topic]);

  const topicKey = `${language}:${topicId}`;
  const progress = topicProgress[topicKey];

  const { prevTopic, nextTopic } = useMemo(() => {
    if (!course || !topic) return { prevTopic: null, nextTopic: null };
    const idx = course.topics.findIndex((t) => t.id === topic.id);
    return {
      prevTopic: idx > 0 ? course.topics[idx - 1] : null,
      nextTopic: idx < course.topics.length - 1 ? course.topics[idx + 1] : null,
    };
  }, [course, topic]);

  if (!course || !topic) {
    return (
      <div className="mx-auto max-w-3xl">
        <StateNotice
          kind="error"
          title="Lesson Topic Not Found"
          message="The requested language or topic does not exist in the Academy syllabus."
          actionLabel="Return to Academy"
          onAction={() => {
            window.location.href = '/academy';
          }}
        />
      </div>
    );
  }

  const handleCompleteLearn = () => {
    recordTopicActivity({ topicKey, stage: 'learn', xpEarned: 20 });
    notify({ title: 'Learn Stage Complete', message: 'Concept recorded (+20 XP if first completion).', kind: 'success' });
    setStage('explore');
  };

  const handleCompleteExplore = () => {
    recordTopicActivity({ topicKey, stage: 'explore', xpEarned: 15 });
    notify({ title: 'Explore Stage Complete', message: 'Moving to hands-on Practice (+15 XP if new).', kind: 'success' });
    setStage('practice');
  };

  const handleSubmitAssessment = () => {
    let correct = 0;
    const weakSet = new Set<string>();

    topic.assessment.forEach((item) => {
      if (assessmentAnswers[item.id] === item.correctAnswer) {
        correct += 1;
      } else {
        weakSet.add(item.conceptTag);
      }
    });

    const total = topic.assessment.length;
    const score = Math.round((correct / total) * 100);
    const weakConcepts = Array.from(weakSet);

    recordTopicActivity({
      topicKey,
      stage: 'assessment',
      xpEarned: score >= 70 ? 50 : 20,
      assessmentScore: score,
      weakConcepts,
    });

    setLastEval({ score, correct, total, weakConcepts });
    setStage('evaluation');
    notify({
      title: `Assessment Scored: ${score}%`,
      message: score >= 70 ? 'Great topic mastery!' : 'Review the suggested weak concepts below.',
      kind: score >= 70 ? 'success' : 'info',
    });
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Header */}
      <header className="budiq-card rounded-3xl p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
              <Link to={`/academy/${course.id}`} className="text-[#EAAA00] hover:underline">
                {course.name} Syllabus
              </Link>
              <span className="text-[var(--text-muted)]">·</span>
              <span>{topic.level}</span>
              <span className="text-[var(--text-muted)]">·</span>
              <span>Topic-Locked Mode (100% {course.name}: {topic.title})</span>
            </div>
            <h1 className="mt-2 text-2xl font-bold sm:text-3xl">{topic.title}</h1>
          </div>

          <div className="rounded-2xl border border-[#EAAA00]/35 bg-[var(--accent-gold-bg)] px-4 py-2.5 text-right">
            <span className="text-[11px] text-[var(--text-muted)]">Topic Mastery</span>
            <p className="font-display text-xl font-bold text-[#EAAA00]">
              {progress?.masteryPercent ?? 0}%
            </p>
          </div>
        </div>

        {/* 7-Stage Stepper */}
        <nav aria-label="Topic learning stages" className="mt-5 flex flex-wrap gap-2">
          {STAGES.map((st) => {
            const Icon = st.icon;
            const active = stage === st.id;
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => setStage(st.id)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#3A0F34] text-[#DDE3E8]'
                    : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Icon className="h-3.5 w-3.5 text-[#EAAA00]" aria-hidden="true" />
                <span>{st.label}</span>
              </button>
            );
          })}
        </nav>
      </header>

      {/* Stage Content */}
      <section className="budiq-card rounded-3xl p-6 sm:p-8">
        {/* 1. LEARN */}
        {stage === 'learn' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-bold">1. Learn — Core Concept</h2>
              <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                {topic.learn.concept}
              </p>
            </div>

            <div>
              <h3 className="text-sm font-bold">Standard Syntax</h3>
              <div className="mt-2">
                <CodeBlock code={topic.learn.syntax} language={course.name} title="Syntax Pattern" />
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-sm font-bold">Annotated Code Examples</h3>
              {topic.learn.examples.map((ex, i) => (
                <div key={i} className="space-y-2">
                  <p className="text-xs font-semibold text-[#EAAA00]">{ex.title}</p>
                  <CodeBlock code={ex.code} language={course.name} />
                  <p className="text-xs text-[var(--text-secondary)]">{ex.note}</p>
                </div>
              ))}
            </div>

            <div className="rounded-2xl border border-[#EAAA00]/35 bg-[var(--accent-gold-bg)] p-4">
              <h3 className="text-xs font-bold tracking-wider text-[#EAAA00] uppercase">Important Notes</h3>
              <ul className="mt-2 space-y-1.5 text-xs">
                {topic.learn.importantNotes.map((n, i) => (
                  <li key={i}>• {n}</li>
                ))}
              </ul>
            </div>

            <div className="flex justify-end">
              <Button onClick={handleCompleteLearn} icon={<ArrowRight className="h-4 w-4" />}>
                Complete Learn &amp; Go to Explore
              </Button>
            </div>
          </div>
        )}

        {/* 2. EXPLORE */}
        {stage === 'explore' && (
          <div className="space-y-6">
            <h2 className="text-xl font-bold">2. Explore — Real-World Context</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {topic.explore.useCases.map((uc) => (
                <div key={uc.title} className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-4">
                  <h3 className="text-sm font-bold">{uc.title}</h3>
                  <p className="mt-1.5 text-xs text-[var(--text-secondary)]">{uc.description}</p>
                </div>
              ))}
            </div>

            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-5">
              <span className="text-xs font-bold text-[#EAAA00] uppercase">Engineering Story</span>
              <h3 className="mt-1 text-base font-bold">{topic.explore.story.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                {topic.explore.story.narrative}
              </p>
            </div>

            <CodeBlock
              code={topic.explore.practicalExample.code}
              language={course.name}
              title={topic.explore.practicalExample.label}
            />

            <div className="flex justify-between">
              <Button variant="outline" onClick={() => setStage('learn')}>
                Back to Learn
              </Button>
              <Button onClick={handleCompleteExplore} icon={<ArrowRight className="h-4 w-4" />}>
                Continue to Practice
              </Button>
            </div>
          </div>
        )}

        {/* 3. PRACTICE */}
        {stage === 'practice' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-bold">3. Practice — {topic.title}</h2>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                Exercises strictly focused on {course.name} {topic.title}.
              </p>
            </div>

            {topic.practice.map((ex, idx) => {
              const chosen = practiceSelections[ex.id];
              const isChecked = practiceChecked[ex.id];
              const isCorrect = chosen === ex.expectedAnswer;
              return (
                <div key={ex.id} className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-5 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono font-bold text-[#EAAA00]">
                      EXERCISE {idx + 1} · {ex.type.toUpperCase()}
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowHint((h) => ({ ...h, [ex.id]: !h[ex.id] }))}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#EAAA00] hover:underline cursor-pointer"
                    >
                      <Lightbulb className="h-3.5 w-3.5" />
                      {showHint[ex.id] ? 'Hide Hint' : 'Show Hint'}
                    </button>
                  </div>
                  <p className="text-sm font-semibold">{ex.prompt}</p>
                  <CodeBlock code={ex.code} language={course.name} />

                  {showHint[ex.id] && (
                    <p className="rounded-xl bg-[var(--accent-gold-bg)] p-3 text-xs">
                      <strong>Hint:</strong> {ex.hint}
                    </p>
                  )}

                  {ex.options && (
                    <div className="grid gap-2 sm:grid-cols-2">
                      {ex.options.map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() =>
                            setPracticeSelections((s) => ({ ...s, [ex.id]: opt }))
                          }
                          className={`rounded-xl border p-3 text-left text-xs font-medium cursor-pointer ${
                            chosen === opt
                              ? 'border-[#EAAA00] bg-[var(--accent-gold-bg)]'
                              : 'border-[var(--border-strong)] bg-[var(--bg-surface)]'
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center gap-3">
                    <Button
                      size="sm"
                      disabled={!chosen}
                      onClick={() => {
                        setPracticeChecked((c) => ({ ...c, [ex.id]: true }));
                        if (chosen === ex.expectedAnswer) {
                          recordTopicActivity({
                            topicKey,
                            stage: 'practice',
                            itemId: ex.id,
                            xpEarned: 25,
                          });
                        }
                      }}
                    >
                      Check Answer
                    </Button>
                    {isChecked && (
                      <span
                        className={`text-xs font-semibold ${
                          isCorrect ? 'text-emerald-500' : 'text-rose-500'
                        }`}
                      >
                        {isCorrect ? 'Correct! (+25 XP on first pass)' : 'Not quite — review the explanation below.'}
                      </span>
                    )}
                  </div>
                  {isChecked && (
                    <p className="text-xs text-[var(--text-secondary)]">
                      <strong>Explanation:</strong> {ex.explanation}
                    </p>
                  )}
                </div>
              );
            })}

            <div className="flex justify-end">
              <Button onClick={() => setStage('questions')} icon={<ArrowRight className="h-4 w-4" />}>
                Proceed to Topic Questions
              </Button>
            </div>
          </div>
        )}

        {/* 4. TOPIC-SPECIFIC QUESTIONS */}
        {stage === 'questions' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-bold">4. Topic-Specific Questions</h2>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                Graduated difficulty questions locked exclusively to {topic.title}.
              </p>
            </div>

            {topic.questions.map((q) => {
              const selected = questionSelections[q.id];
              const submitted = questionSubmitted[q.id];
              const correct = selected === q.correctIndex;
              return (
                <div key={q.id} className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-5 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="rounded-full bg-[#3A0F34] px-2.5 py-0.5 font-semibold text-[#EAAA00]">
                      {q.difficulty}
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowHint((h) => ({ ...h, [q.id]: !h[q.id] }))}
                      className="text-xs font-medium text-[#EAAA00] hover:underline cursor-pointer"
                    >
                      {showHint[q.id] ? 'Hide Hint' : 'Need a Hint?'}
                    </button>
                  </div>
                  <p className="text-sm font-semibold">{q.question}</p>
                  {showHint[q.id] && (
                    <p className="rounded-xl bg-[var(--accent-gold-bg)] p-3 text-xs">{q.hint}</p>
                  )}
                  <div className="space-y-2">
                    {q.options.map((opt, i) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setQuestionSelections((s) => ({ ...s, [q.id]: i }))}
                        className={`block w-full rounded-xl border px-3.5 py-2.5 text-left text-xs font-medium cursor-pointer ${
                          selected === i
                            ? 'border-[#EAAA00] bg-[var(--accent-gold-bg)]'
                            : 'border-[var(--border-strong)] bg-[var(--bg-surface)]'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                  <Button
                    size="sm"
                    disabled={typeof selected !== 'number'}
                    onClick={() => {
                      setQuestionSubmitted((s) => ({ ...s, [q.id]: true }));
                      if (selected === q.correctIndex) {
                        recordTopicActivity({
                          topicKey,
                          stage: 'question',
                          itemId: q.id,
                          xpEarned: 20,
                        });
                      }
                    }}
                  >
                    Verify Answer
                  </Button>
                  {submitted && (
                    <p className={`text-xs ${correct ? 'text-emerald-500' : 'text-rose-500'}`}>
                      {correct ? 'Correct! ' : 'Review: '}
                      <span className="text-[var(--text-secondary)]">{q.explanation}</span>
                    </p>
                  )}
                </div>
              );
            })}

            <div className="flex justify-end">
              <Button onClick={() => setStage('challenges')} icon={<ArrowRight className="h-4 w-4" />}>
                Open Coding Challenges
              </Button>
            </div>
          </div>
        )}

        {/* 5. CODING CHALLENGES */}
        {stage === 'challenges' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-bold">5. Coding Challenges</h2>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                Complete the solution using {course.name}. Demo verification checks required syntax
                patterns without executing code on the host server.
              </p>
            </div>

            {topic.challenges.map((ch) => {
              const codeVal = challengeCode[ch.id] ?? ch.starterCode;
              const status = challengeResult[ch.id];
              return (
                <div key={ch.id} className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-base font-bold">{ch.title}</h3>
                    <span className="rounded-full bg-[var(--accent-gold-bg)] px-2.5 py-0.5 text-xs font-bold text-[#EAAA00]">
                      +{ch.xpReward} XP · {ch.difficulty}
                    </span>
                  </div>
                  <p className="text-sm text-[var(--text-secondary)]">{ch.scenario}</p>

                  <label htmlFor={`ch-${ch.id}`} className="visually-hidden">
                    Solution editor for {ch.title}
                  </label>
                  <textarea
                    id={`ch-${ch.id}`}
                    rows={7}
                    spellCheck={false}
                    value={codeVal}
                    onChange={(e) =>
                      setChallengeCode((c) => ({ ...c, [ch.id]: e.target.value }))
                    }
                    className="w-full rounded-xl border border-[#DDE3E8]/15 bg-[#0e0b12] p-4 font-mono text-[13px] text-[#DDE3E8]"
                    style={{ colorScheme: 'dark' }}
                  />

                  <div className="flex flex-wrap items-center gap-3">
                    <Button
                      size="sm"
                      onClick={() => {
                        const ok = ch.expectedKeywords.every((kw) => codeVal.includes(kw));
                        setChallengeResult((r) => ({ ...r, [ch.id]: ok ? 'pass' : 'retry' }));
                        if (ok) {
                          recordTopicActivity({
                            topicKey,
                            stage: 'challenge',
                            itemId: ch.id,
                            xpEarned: ch.xpReward,
                          });
                          notify({
                            title: 'Challenge Passed!',
                            message: `Verified required ${course.name} structure (+${ch.xpReward} XP).`,
                            kind: 'success',
                          });
                        }
                      }}
                    >
                      Verify Solution
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        setShowSolution((s) => ({ ...s, [ch.id]: !s[ch.id] }))
                      }
                    >
                      {showSolution[ch.id] ? 'Hide Sample Solution' : 'View Sample Solution'}
                    </Button>
                    {status === 'pass' && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-500">
                        <CheckCircle2 className="h-4 w-4" /> Passed Pattern Check
                      </span>
                    )}
                    {status === 'retry' && (
                      <span className="text-xs font-semibold text-amber-500">
                        Include expected constructs: {ch.expectedKeywords.join(', ')}
                      </span>
                    )}
                  </div>

                  {showSolution[ch.id] && (
                    <CodeBlock code={ch.sampleSolution} language={course.name} title="Sample Solution" />
                  )}
                </div>
              );
            })}

            <div className="flex justify-end">
              <Button onClick={() => setStage('assessment')} icon={<ArrowRight className="h-4 w-4" />}>
                Start Topic Assessment
              </Button>
            </div>
          </div>
        )}

        {/* 6. ASSESSMENT */}
        {stage === 'assessment' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-bold">6. Topic Assessment — {topic.title}</h2>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                Answer all topic-specific questions below, then submit for detailed Evaluation.
              </p>
            </div>

            {topic.assessment.map((item, idx) => (
              <div key={item.id} className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-5 space-y-3">
                <span className="font-mono text-xs font-bold text-[#EAAA00]">
                  QUESTION {idx + 1} · {item.kind.toUpperCase()}
                </span>
                <p className="text-sm font-semibold">{item.prompt}</p>
                {item.code && <CodeBlock code={item.code} language={course.name} />}
                {item.options && (
                  <div className="space-y-2">
                    {item.options.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() =>
                          setAssessmentAnswers((a) => ({ ...a, [item.id]: opt }))
                        }
                        className={`block w-full rounded-xl border px-3.5 py-2.5 text-left text-xs font-medium cursor-pointer ${
                          assessmentAnswers[item.id] === opt
                            ? 'border-[#EAAA00] bg-[var(--accent-gold-bg)]'
                            : 'border-[var(--border-strong)] bg-[var(--bg-surface)]'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}

            <div className="flex justify-end">
              <Button
                onClick={handleSubmitAssessment}
                disabled={Object.keys(assessmentAnswers).length < topic.assessment.length}
              >
                Submit Assessment for Evaluation
              </Button>
            </div>
          </div>
        )}

        {/* 7. EVALUATION */}
        {stage === 'evaluation' && (
          <div className="space-y-6">
            <h2 className="text-xl font-bold">7. Evaluation &amp; Mistake Analysis</h2>
            {!lastEval && typeof progress?.assessmentScore !== 'number' ? (
              <StateNotice
                kind="empty"
                title="No Assessment Attempt Yet"
                message="Complete Stage 6 (Assessment) to generate your score, mistake analysis, and revision plan."
                actionLabel="Go to Assessment"
                onAction={() => setStage('assessment')}
              />
            ) : (
              <>
                <div className="rounded-2xl bg-[#3A0F34] p-6 text-[#DDE3E8] flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-bold tracking-wider text-[#EAAA00] uppercase">
                      Topic Evaluation Score
                    </p>
                    <p className="mt-1 text-sm">
                      {lastEval
                        ? `${lastEval.correct} of ${lastEval.total} correct on this attempt`
                        : `Best recorded score: ${progress?.assessmentScore}% (${progress?.attempts} attempt)`}
                    </p>
                  </div>
                  <span className="font-display text-4xl font-bold text-[#EAAA00]">
                    {lastEval ? lastEval.score : progress?.assessmentScore}%
                  </span>
                </div>

                <div className="space-y-3">
                  <h3 className="text-sm font-bold">Answer Review &amp; Explanations</h3>
                  {topic.assessment.map((item) => {
                    const userAns = assessmentAnswers[item.id];
                    const isRight = userAns === item.correctAnswer;
                    return (
                      <div key={item.id} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-4 text-xs space-y-1.5">
                        <p className="font-semibold">{item.prompt}</p>
                        <p>
                          <strong>Correct Answer:</strong>{' '}
                          <span className="text-emerald-500">{item.correctAnswer}</span>
                          {userAns && !isRight && (
                            <span className="ml-2 text-rose-500">(Your answer: {userAns})</span>
                          )}
                        </p>
                        <p className="text-[var(--text-secondary)]">{item.explanation}</p>
                      </div>
                    );
                  })}
                </div>

                <div className="rounded-2xl border border-[#EAAA00]/35 bg-[var(--accent-gold-bg)] p-4 text-xs space-y-2">
                  <p className="font-bold text-[#EAAA00]">Suggested Revision &amp; Extra Practice</p>
                  {(lastEval?.weakConcepts.length || progress?.weakConcepts.length) ? (
                    <p>
                      Focus areas to revise:{' '}
                      <strong>
                        {(lastEval?.weakConcepts ?? progress?.weakConcepts ?? []).join(', ')}
                      </strong>
                      . Revisit the Learn notes or retry Practice exercises before retaking.
                    </p>
                  ) : (
                    <p>
                      Zero weak concepts detected! You are ready to advance to the next topic in{' '}
                      {course.name}.
                    </p>
                  )}
                  <div className="pt-1 flex gap-2">
                    <Button size="sm" variant="outline" onClick={() => setStage('practice')}>
                      Extra Practice
                    </Button>
                    <Button size="sm" onClick={() => setStage('assessment')}>
                      Retake Assessment
                    </Button>
                  </div>
                </div>
              </>
            )}
          </div>
        )}
      </section>

      {/* Previous / Next Lesson Navigation */}
      <nav
        aria-label="Lesson sequence"
        className="flex flex-wrap items-center justify-between gap-3 pt-2"
      >
        {prevTopic ? (
          <Link to={`/academy/${course.id}/${prevTopic.id}`}>
            <Button variant="outline" icon={<ArrowLeft className="h-4 w-4" />}>
              Previous: {prevTopic.title}
            </Button>
          </Link>
        ) : (
          <Link to={`/academy/${course.id}`}>
            <Button variant="outline" icon={<ArrowLeft className="h-4 w-4" />}>
              Back to {course.name} Syllabus
            </Button>
          </Link>
        )}

        {nextTopic ? (
          <Link to={`/academy/${course.id}/${nextTopic.id}`}>
            <Button icon={<ArrowRight className="h-4 w-4" />}>
              Next: {nextTopic.title}
            </Button>
          </Link>
        ) : (
          <Link to="/academy/languages">
            <Button icon={<ArrowRight className="h-4 w-4" />}>Explore More Languages</Button>
          </Link>
        )}
      </nav>
    </div>
  );
}
