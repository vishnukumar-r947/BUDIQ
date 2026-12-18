import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Search } from 'lucide-react';
import { ACADEMY_COURSES } from '../../data/academyData';
import { useProgress } from '../../context/ProgressContext';

const CATEGORIES = ['All', 'Systems', 'Backend & General', 'Web & UI', 'Data & Query'] as const;

export default function AcademyLanguagesPage() {
  const { topicProgress } = useProgress();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('All');

  useEffect(() => {
    document.title = 'Languages Directory | BUDIQ Academy';
  }, []);

  const filtered = ACADEMY_COURSES.filter((c) => {
    const matchesCategory = category === 'All' || c.category === category;
    const matchesQuery =
      c.name.toLowerCase().includes(query.toLowerCase()) ||
      c.tagline.toLowerCase().includes(query.toLowerCase());
    return matchesCategory && matchesQuery;
  });

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <header className="budiq-card rounded-3xl p-6">
        <h1 className="text-2xl font-bold">Supported Programming Languages</h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Choose a language to inspect its Beginner, Intermediate, and Advanced syllabus.
        </p>

        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative max-w-sm flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
            <label htmlFor="lang-search" className="visually-hidden">
              Search programming languages
            </label>
            <input
              id="lang-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search C, Python, SQL..."
              className="w-full min-h-10 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-primary)] pr-3 pl-10 text-sm"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                  category === cat
                    ? 'bg-[#3A0F34] text-[#DDE3E8]'
                    : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((course) => {
          const avg = Math.round(
            course.topics.reduce(
              (sum, t) => sum + (topicProgress[`${course.id}:${t.id}`]?.masteryPercent ?? 0),
              0
            ) / course.topics.length
          );
          return (
            <Link
              key={course.id}
              to={`/academy/${course.id}`}
              className="budiq-card rounded-2xl p-5 transition-all hover:border-[#EAAA00]"
            >
              <div className="flex items-center justify-between">
                <span className="font-display text-xl font-bold">{course.name}</span>
                <span className="rounded-full bg-[var(--accent-gold-bg)] px-2.5 py-0.5 text-xs font-bold text-[#EAAA00]">
                  {avg}% mastery
                </span>
              </div>
              <p className="mt-2 text-xs text-[var(--text-secondary)]">{course.tagline}</p>
              <ul className="mt-4 space-y-1.5 text-xs text-[var(--text-muted)]">
                {course.topics.map((t) => (
                  <li key={t.id}>
                    • {t.level}: {t.title}
                  </li>
                ))}
              </ul>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#EAAA00]">
                View Syllabus <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
