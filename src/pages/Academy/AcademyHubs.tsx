import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ClipboardCheck, Code2, Sparkles } from 'lucide-react';
import { Button } from '../../components/common/UIPrimitives';
import { useProgress } from '../../context/ProgressContext';
import { ACADEMY_COURSES } from '../../data/academyData';

export function AcademyPracticeHubPage() {
  const { topicProgress } = useProgress();

  useEffect(() => {
    document.title = 'Practice Hub | BUDIQ Academy';
  }, []);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <header className="budiq-card rounded-3xl p-6">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#3A0F34] text-[#EAAA00]">
            <Code2 className="h-5 w-5" />
          </span>
          <div>
            <h1 className="text-2xl font-bold">Topic-Locked Practice Hub</h1>
            <p className="text-sm text-[var(--text-secondary)]">
              Jump directly into any topic’s hands-on exercises and coding challenges.
            </p>
          </div>
        </div>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {ACADEMY_COURSES.flatMap((course) =>
          course.topics.slice(0, 2).map((topic) => {
            const prog = topicProgress[`${course.id}:${topic.id}`];
            return (
              <article key={`${course.id}-${topic.id}`} className="budiq-card rounded-2xl p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-[#EAAA00]">{course.name}</span>
                    <span className="rounded-full bg-[var(--bg-elevated)] px-2.5 py-0.5">{topic.level}</span>
                  </div>
                  <h2 className="mt-2 text-base font-bold">{topic.title}</h2>
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">
                    {topic.practice.length} interactive drill(s) · {topic.challenges.length} challenge(s)
                  </p>
                  {prog?.weakConcepts.length ? (
                    <p className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-amber-500">
                      <Sparkles className="h-3.5 w-3.5" /> Revise: {prog.weakConcepts.join(', ')}
                    </p>
                  ) : null}
                </div>
                <Link to={`/academy/${course.id}/${topic.id}`} className="mt-4">
                  <Button size="sm" variant="outline" className="w-full" icon={<ArrowRight className="h-4 w-4" />}>
                    Open Practice
                  </Button>
                </Link>
              </article>
            );
          })
        )}
      </div>
    </div>
  );
}

export function AcademyAssessmentHubPage() {
  const { topicProgress } = useProgress();

  useEffect(() => {
    document.title = 'Assessment Center | BUDIQ Academy';
  }, []);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <header className="budiq-card rounded-3xl p-6">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#3A0F34] text-[#EAAA00]">
            <ClipboardCheck className="h-5 w-5" />
          </span>
          <div>
            <h1 className="text-2xl font-bold">Topic Assessment Center</h1>
            <p className="text-sm text-[var(--text-secondary)]">
              Evaluate your mastery per topic with instant mistake analysis and targeted revision.
            </p>
          </div>
        </div>
      </header>

      <div className="grid gap-4 sm:grid-cols-2">
        {ACADEMY_COURSES.map((course) => {
          const primary = course.topics[0];
          const prog = topicProgress[`${course.id}:${primary.id}`];
          return (
            <article key={course.id} className="budiq-card rounded-2xl p-5 flex items-center justify-between gap-4">
              <div>
                <span className="text-xs font-bold text-[#EAAA00]">{course.name}</span>
                <h2 className="mt-1 text-base font-bold">{primary.title}</h2>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">
                  Best Score: {prog?.assessmentScore !== null && prog?.assessmentScore !== undefined ? `${prog.assessmentScore}%` : 'Not attempted'} · Attempts: {prog?.attempts ?? 0}
                </p>
              </div>
              <Link to={`/academy/${course.id}/${primary.id}`}>
                <Button size="sm">Open Topic</Button>
              </Link>
            </article>
          );
        })}
      </div>
    </div>
  );
}
