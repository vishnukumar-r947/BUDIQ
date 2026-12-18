import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, CheckCircle2, ClipboardCheck, Code2, Sparkles } from 'lucide-react';
import { Button } from '../../components/common/UIPrimitives';
import { useProgress } from '../../context/ProgressContext';
import { ACADEMY_COURSES } from '../../data/academyData';

export default function AcademyOverviewPage() {
  const { topicProgress } = useProgress();

  useEffect(() => {
    document.title = 'Programming Academy | BUDIQ';
  }, []);

  const weakTopics = Object.values(topicProgress).filter((t) => t.weakConcepts.length > 0);

  return (
    <div className="mx-auto max-w-7xl space-y-7">
      <header className="budiq-card rounded-3xl p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <p className="text-xs font-bold tracking-[0.2em] text-[#EAAA00] uppercase">
              BUDIQ Programming Academy
            </p>
            <h1 className="mt-2 text-2xl font-bold sm:text-3xl">
              Learn with clarity. Practice with strict topic mastery.
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-[var(--text-secondary)]">
              Every language track covers Beginner, Intermediate, and Advanced concepts through a
              7-stage learning loop: Learn, Explore, Practice, Questions, Challenges, Assessment,
              and Mistake Evaluation.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link to="/academy/practice">
              <Button variant="outline" icon={<Code2 className="h-4 w-4" />}>
                Practice Hub
              </Button>
            </Link>
            <Link to="/academy/assessment">
              <Button icon={<ClipboardCheck className="h-4 w-4" />}>Assessments</Button>
            </Link>
          </div>
        </div>
      </header>

      {weakTopics.length > 0 && (
        <section className="rounded-2xl border border-[#EAAA00]/40 bg-[var(--accent-gold-bg)] p-5">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-[#EAAA00]" aria-hidden="true" />
              <div>
                <h2 className="text-sm font-bold">Revision Recommended</h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  Focus areas detected: {weakTopics.flatMap((w) => w.weakConcepts).join(', ')}.
                </p>
              </div>
            </div>
            <Link
              to={`/academy/${weakTopics[0].topicKey.replace(':', '/')}`}
              className="text-xs font-bold text-[#EAAA00] hover:underline"
            >
              Revise Topic →
            </Link>
          </div>
        </section>
      )}

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold">All 8 Language Tracks</h2>
          <Link to="/academy/languages" className="text-xs font-semibold text-[#EAAA00] hover:underline">
            Filter Directory →
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {ACADEMY_COURSES.map((course) => {
            const topicRecords = course.topics.map(
              (t) => topicProgress[`${course.id}:${t.id}`]
            );
            const avgMastery = Math.round(
              topicRecords.reduce((sum, rec) => sum + (rec?.masteryPercent ?? 0), 0) /
                course.topics.length
            );
            const completedCount = topicRecords.filter((r) => (r?.masteryPercent ?? 0) >= 80).length;

            return (
              <Link
                key={course.id}
                to={`/academy/${course.id}`}
                className="budiq-card group flex flex-col justify-between rounded-2xl p-5 transition-all hover:border-[#EAAA00]/60"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span
                      className="flex h-10 w-10 items-center justify-center rounded-xl font-display text-xs font-bold text-[#100D13]"
                      style={{ backgroundColor: course.accentColor }}
                    >
                      {course.name.slice(0, 3).toUpperCase()}
                    </span>
                    <span className="rounded-full bg-[var(--bg-elevated)] px-2.5 py-0.5 text-[11px] font-medium">
                      {course.category}
                    </span>
                  </div>
                  <h3 className="mt-4 text-lg font-bold">{course.name}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {course.tagline}
                  </p>
                </div>

                <div className="mt-5 border-t border-[var(--border-subtle)] pt-3.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-1 text-[var(--text-muted)]">
                      <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                      {completedCount}/{course.topics.length} mastered
                    </span>
                    <span className="font-semibold text-[#EAAA00]">{avgMastery}%</span>
                  </div>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[var(--bg-elevated)]">
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${Math.max(4, avgMastery)}%`, backgroundColor: course.accentColor }}
                    />
                  </div>
                  <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold group-hover:text-[#EAAA00]">
                    Open Syllabus <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="budiq-card rounded-2xl p-6">
        <h2 className="text-base font-bold">Topic Lock &amp; Mastery Policy</h2>
        <div className="mt-3 grid gap-3 text-xs text-[var(--text-secondary)] sm:grid-cols-3">
          <div className="flex items-start gap-2">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#EAAA00]" aria-hidden="true" />
            <span>Guided order unlocks Intermediate and Advanced tiers smoothly as you reach 50%+ mastery.</span>
          </div>
          <div className="flex items-start gap-2">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#EAAA00]" aria-hidden="true" />
            <span>Never permanently locked: learners can always opt to practice ahead or revise weak concepts.</span>
          </div>
          <div className="flex items-start gap-2">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#EAAA00]" aria-hidden="true" />
            <span>Zero topic drift: every quiz and challenge tests only the active language and topic.</span>
          </div>
        </div>
      </section>
    </div>
  );
}
