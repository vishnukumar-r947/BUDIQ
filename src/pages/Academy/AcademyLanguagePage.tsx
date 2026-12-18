import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Clock, Lock, Unlock } from 'lucide-react';
import { Button } from '../../components/common/UIPrimitives';
import { StateNotice } from '../../components/common/DialogsAndStates';
import { useProgress } from '../../context/ProgressContext';
import { getCourseByLanguage } from '../../data/academyData';
import type { DifficultyLevel } from '../../types';

const LEVELS: DifficultyLevel[] = ['Beginner', 'Intermediate', 'Advanced'];

export default function AcademyLanguagePage() {
  const { language = '' } = useParams();
  const course = getCourseByLanguage(language);
  const { topicProgress } = useProgress();
  const [overriddenLocks, setOverriddenLocks] = useState<Record<string, boolean>>({});

  useEffect(() => {
    document.title = course ? `${course.name} Syllabus | BUDIQ Academy` : 'Language Not Found | BUDIQ';
  }, [course]);

  if (!course) {
    return (
      <div className="mx-auto max-w-3xl">
        <StateNotice
          kind="error"
          title="Language Track Not Found"
          message={`We could not find an Academy syllabus for "${language}".`}
          actionLabel="Browse All Languages"
          onAction={() => {
            window.location.href = '/academy/languages';
          }}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <header className="budiq-card rounded-3xl p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <span className="rounded-full bg-[var(--bg-elevated)] px-3 py-1 text-xs font-semibold">
              {course.category}
            </span>
            <h1 className="mt-3 text-3xl font-bold">{course.name} Structured Syllabus</h1>
            <p className="mt-1.5 text-sm text-[var(--text-secondary)]">{course.tagline}</p>
          </div>
          <Link to={`/academy/${course.id}/${course.topics[0].id}`}>
            <Button icon={<ArrowRight className="h-4 w-4" />}>Start First Lesson</Button>
          </Link>
        </div>
      </header>

      <div className="space-y-6">
        {LEVELS.map((lvl) => {
          const levelTopics = course.topics.filter((t) => t.level === lvl);
          return (
            <section key={lvl} className="space-y-3">
              <h2 className="text-sm font-bold tracking-wider text-[#EAAA00] uppercase">
                {lvl} Level
              </h2>
              {levelTopics.map((topic) => {
                const key = `${course.id}:${topic.id}`;
                const record = topicProgress[key];
                const prevTopic = course.topics.find((t) => t.order === topic.order - 1);
                const prevMastery = prevTopic
                  ? topicProgress[`${course.id}:${prevTopic.id}`]?.masteryPercent ?? 0
                  : 100;
                const recommendedLocked = topic.order > 1 && prevMastery < 40 && !overriddenLocks[topic.id];
                const mastery = record?.masteryPercent ?? 0;

                return (
                  <article key={topic.id} className="budiq-card rounded-2xl p-5">
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs text-[#EAAA00]">TOPIC 0{topic.order}</span>
                          <span className="inline-flex items-center gap-1 text-xs text-[var(--text-muted)]">
                            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                            {topic.durationMinutes} min
                          </span>
                          {mastery >= 80 && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-500">
                              <CheckCircle2 className="h-3 w-3" /> Mastered
                            </span>
                          )}
                        </div>
                        <h3 className="text-lg font-bold">{topic.title}</h3>
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {topic.subtopics.map((sub) => (
                            <span
                              key={sub}
                              className="rounded-lg bg-[var(--bg-elevated)] px-2.5 py-1 text-[11px] font-medium"
                            >
                              {sub}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="flex flex-col items-start gap-2 sm:items-end">
                        <span className="text-xs font-semibold text-[#EAAA00]">
                          {mastery}% mastery · {record?.attempts ?? 0} attempt(s)
                        </span>
                        {recommendedLocked ? (
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="inline-flex items-center gap-1 text-xs text-[var(--text-muted)]">
                              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                              Recommended after Topic 0{topic.order - 1}
                            </span>
                            <Button
                              size="sm"
                              variant="outline"
                              icon={<Unlock className="h-3.5 w-3.5" />}
                              onClick={() =>
                                setOverriddenLocks((prev) => ({ ...prev, [topic.id]: true }))
                              }
                            >
                              Unlock &amp; Explore Anyway
                            </Button>
                          </div>
                        ) : (
                          <Link to={`/academy/${course.id}/${topic.id}`}>
                            <Button size="sm" icon={<ArrowRight className="h-4 w-4" />}>
                              {mastery > 0 ? 'Continue Topic' : 'Start Topic'}
                            </Button>
                          </Link>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </section>
          );
        })}
      </div>
    </div>
  );
}
