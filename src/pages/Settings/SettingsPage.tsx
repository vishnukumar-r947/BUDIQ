import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  BookOpen,
  Eye,
  HelpCircle,
  KeyRound,
  LogOut,
  Monitor,
  Moon,
  Shield,
  Sun,
  Trash2,
  User,
} from 'lucide-react';
import { Button } from '../../components/common/UIPrimitives';
import { ConfirmDialog } from '../../components/common/DialogsAndStates';
import { useAuth } from '../../context/AuthContext';
import { useProgress } from '../../context/ProgressContext';
import { useTheme } from '../../context/ThemeContext';
import { useToast } from '../../context/ToastContext';
import { ALL_LANGUAGES_META } from '../../data/academyData';
import type { LanguageId } from '../../types';

export default function SettingsPage() {
  const navigate = useNavigate();
  const { user, updateProfile, logout, firebaseReady } = useAuth();
  const { preferences, updatePreferences, resetDemoProgress } = useProgress();
  const {
    themePreference,
    setThemePreference,
    reducedMotion,
    setReducedMotion,
    textSize,
    setTextSize,
  } = useTheme();
  const { notify } = useToast();

  const [nameInput, setNameInput] = useState(user?.name || '');
  const [emailInput, setEmailInput] = useState(user?.email || '');
  const [roleInput, setRoleInput] = useState(user?.roleTitle || '');
  const [supportMsg, setSupportMsg] = useState('');
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  useEffect(() => {
    document.title = 'Settings | BUDIQ';
  }, []);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameInput.trim()) return;
    updateProfile({
      name: nameInput.trim(),
      email: emailInput.trim(),
      roleTitle: roleInput.trim(),
    });
    notify({ title: 'Profile Updated', message: 'Saved locally (Demo session state).', kind: 'success' });
  };

  const togglePreferredLang = (id: LanguageId) => {
    const exists = preferences.preferredLanguages.includes(id);
    const next = exists
      ? preferences.preferredLanguages.filter((l) => l !== id)
      : [...preferences.preferredLanguages, id];
    updatePreferences({ preferredLanguages: next });
  };

  const handleDeleteAccountConfirm = async () => {
    setDeleteDialogOpen(false);
    resetDemoProgress();
    await logout();
    notify({
      title: 'Demo Account Cleared',
      message: 'Local demo data erased. Connect backend API for permanent account deletion.',
      kind: 'info',
    });
    navigate('/');
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <header className="budiq-card rounded-3xl p-6">
        <h1 className="text-2xl font-bold sm:text-3xl">Settings &amp; Preferences</h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Customize theme, accessibility, profile, learning preferences, and privacy controls.
        </p>
      </header>

      {/* 1. APPEARANCE */}
      <section className="budiq-card rounded-2xl p-6">
        <div className="flex items-center gap-2.5">
          <Sun className="h-5 w-5 text-[#EAAA00]" aria-hidden="true" />
          <h2 className="text-lg font-bold">1. Appearance &amp; Theme</h2>
        </div>
        <p className="mt-1 text-xs text-[var(--text-secondary)]">
          Applies immediately across every page and persists across refreshes.
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {[
            { id: 'dark', label: 'Dark Theme', icon: Moon, desc: 'Deep #100D13 obsidian canvas' },
            { id: 'light', label: 'Light Theme', icon: Sun, desc: 'Crisp #F6F7F9 studio canvas' },
            { id: 'system', label: 'System Theme', icon: Monitor, desc: 'Follows OS appearance automatically' },
          ].map((opt) => {
            const Icon = opt.icon;
            const selected = themePreference === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={selected}
                onClick={() => setThemePreference(opt.id as 'dark' | 'light' | 'system')}
                className={`rounded-2xl border p-4 text-left cursor-pointer transition-all ${
                  selected
                    ? 'border-[#EAAA00] bg-[var(--accent-gold-bg)]'
                    : 'border-[var(--border-strong)] bg-[var(--bg-primary)]'
                }`}
              >
                <Icon className="h-5 w-5 text-[#EAAA00]" aria-hidden="true" />
                <p className="mt-2 text-sm font-bold">{opt.label}</p>
                <p className="text-xs text-[var(--text-secondary)]">{opt.desc}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* 2. PROFILE */}
      <section className="budiq-card rounded-2xl p-6">
        <div className="flex items-center gap-2.5">
          <User className="h-5 w-5 text-[#EAAA00]" aria-hidden="true" />
          <h2 className="text-lg font-bold">2. Profile</h2>
        </div>
        <form onSubmit={handleSaveProfile} className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="set-name" className="block text-xs font-semibold">Full Name</label>
            <input
              id="set-name"
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              className="mt-1.5 w-full min-h-11 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-primary)] px-3.5 text-sm"
            />
          </div>
          <div>
            <label htmlFor="set-email" className="block text-xs font-semibold">Email</label>
            <input
              id="set-email"
              type="email"
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
              className="mt-1.5 w-full min-h-11 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-primary)] px-3.5 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="set-role" className="block text-xs font-semibold">Developer Headline</label>
            <input
              id="set-role"
              type="text"
              value={roleInput}
              onChange={(e) => setRoleInput(e.target.value)}
              className="mt-1.5 w-full min-h-11 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-primary)] px-3.5 text-sm"
            />
          </div>
          <div className="sm:col-span-2 flex justify-end">
            <Button type="submit" size="sm">Save Profile</Button>
          </div>
        </form>
      </section>

      {/* 3. ACCOUNT & 4. NOTIFICATIONS */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="budiq-card rounded-2xl p-6 space-y-3">
          <div className="flex items-center gap-2.5">
            <KeyRound className="h-5 w-5 text-[#EAAA00]" aria-hidden="true" />
            <h2 className="text-lg font-bold">3. Account &amp; Auth Status</h2>
          </div>
          <p className="text-xs text-[var(--text-secondary)]">
            Active Provider: <strong className="uppercase">{user?.provider || 'demo'}</strong>
          </p>
          <p className="text-xs text-[var(--text-secondary)]">
            Google OAuth Integration:{' '}
            <strong>{firebaseReady ? 'Configured via Firebase .env' : 'Pending .env credentials (Demo Mode active)'}</strong>
          </p>
          <Button
            size="sm"
            variant="outline"
            onClick={() =>
              notify({
                title: 'Password Management (Demo)',
                message: 'Requires Firebase Auth or Express user endpoint in production.',
                kind: 'info',
              })
            }
          >
            Request Password Update
          </Button>
        </section>

        <section className="budiq-card rounded-2xl p-6 space-y-3">
          <div className="flex items-center gap-2.5">
            <Bell className="h-5 w-5 text-[#EAAA00]" aria-hidden="true" />
            <h2 className="text-lg font-bold">4. Notifications</h2>
          </div>
          {[
            { key: 'reminderEnabled', label: 'Daily learning reminders' },
            { key: 'achievementAlerts', label: 'Badge & streak achievement alerts' },
            { key: 'progressAlerts', label: 'Weekly mastery progress summaries' },
          ].map((item) => (
            <label key={item.key} className="flex items-center justify-between text-sm cursor-pointer">
              <span>{item.label}</span>
              <input
                type="checkbox"
                checked={Boolean(preferences[item.key as keyof typeof preferences])}
                onChange={(e) => updatePreferences({ [item.key]: e.target.checked })}
                className="h-4 w-4"
              />
            </label>
          ))}
        </section>
      </div>

      {/* 5. LEARNING PREFERENCES */}
      <section className="budiq-card rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <BookOpen className="h-5 w-5 text-[#EAAA00]" aria-hidden="true" />
          <h2 className="text-lg font-bold">5. Learning Preferences</h2>
        </div>

        <div>
          <p className="text-xs font-semibold text-[var(--text-muted)]">Preferred Programming Languages</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {ALL_LANGUAGES_META.map((lang) => {
              const active = preferences.preferredLanguages.includes(lang.id);
              return (
                <button
                  key={lang.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => togglePreferredLang(lang.id)}
                  className={`rounded-xl border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                    active
                      ? 'border-[#EAAA00] bg-[var(--accent-gold-bg)] text-[#EAAA00]'
                      : 'border-[var(--border-strong)] bg-[var(--bg-primary)]'
                  }`}
                >
                  {lang.name}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="pref-level" className="block text-xs font-semibold">Target Skill Level</label>
            <select
              id="pref-level"
              value={preferences.level}
              onChange={(e) =>
                updatePreferences({ level: e.target.value as 'Beginner' | 'Intermediate' | 'Advanced' })
              }
              className="mt-1.5 w-full min-h-10 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-primary)] px-3 text-sm"
            >
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>
          <div>
            <label htmlFor="pref-goal" className="block text-xs font-semibold">Daily Study Target (minutes)</label>
            <select
              id="pref-goal"
              value={preferences.dailyGoalMinutes}
              onChange={(e) => updatePreferences({ dailyGoalMinutes: Number(e.target.value) })}
              className="mt-1.5 w-full min-h-10 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-primary)] px-3 text-sm"
            >
              <option value={20}>20 min / day</option>
              <option value={45}>45 min / day</option>
              <option value={60}>60 min / day</option>
              <option value={90}>90 min / day</option>
            </select>
          </div>
        </div>
      </section>

      {/* 6. ACCESSIBILITY */}
      <section className="budiq-card rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <Eye className="h-5 w-5 text-[#EAAA00]" aria-hidden="true" />
          <h2 className="text-lg font-bold">6. Accessibility</h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="acc-motion" className="block text-xs font-semibold">Reduced Motion</label>
            <select
              id="acc-motion"
              value={reducedMotion}
              onChange={(e) => setReducedMotion(e.target.value as 'system' | 'on' | 'off')}
              className="mt-1.5 w-full min-h-10 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-primary)] px-3 text-sm"
            >
              <option value="system">Follow OS Preference</option>
              <option value="on">Always Reduce Motion</option>
              <option value="off">Full Motion Enabled</option>
            </select>
          </div>
          <div>
            <label htmlFor="acc-text" className="block text-xs font-semibold">Interface Text Size</label>
            <select
              id="acc-text"
              value={textSize}
              onChange={(e) => setTextSize(e.target.value as 'sm' | 'base' | 'lg')}
              className="mt-1.5 w-full min-h-10 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-primary)] px-3 text-sm"
            >
              <option value="sm">Compact (14px)</option>
              <option value="base">Standard (16px)</option>
              <option value="lg">Large (18px)</option>
            </select>
          </div>
        </div>
      </section>

      {/* 7. PRIVACY & 8. HELP + 9. LOGOUT */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="budiq-card rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <Shield className="h-5 w-5 text-[#EAAA00]" aria-hidden="true" />
            <h2 className="text-lg font-bold">7. Privacy &amp; Data Controls</h2>
          </div>
          <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
            Code snippets entered into BUDIQ Tools remain inside your browser during Demo Mode.
            Future backend integration requires explicit sandbox isolation before code execution.
          </p>
          <div className="flex flex-wrap gap-2.5">
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                resetDemoProgress();
                notify({ title: 'Demo Progress Reset', message: 'Restored initial baseline demo state.', kind: 'info' });
              }}
            >
              Reset Demo Progress
            </Button>
            <Button
              size="sm"
              variant="danger"
              icon={<Trash2 className="h-4 w-4" />}
              onClick={() => setDeleteDialogOpen(true)}
            >
              Delete Account (Demo)
            </Button>
          </div>
        </section>

        <section className="budiq-card rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <HelpCircle className="h-5 w-5 text-[#EAAA00]" aria-hidden="true" />
            <h2 className="text-lg font-bold">8. Help &amp; Support</h2>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!supportMsg.trim()) return;
              setSupportMsg('');
              notify({ title: 'Support Note Recorded (Demo)', message: 'Backend ticket integration documented in README.', kind: 'success' });
            }}
            className="space-y-3"
          >
            <label htmlFor="support-msg" className="block text-xs font-semibold">
              Contact Support
            </label>
            <textarea
              id="support-msg"
              rows={2}
              value={supportMsg}
              onChange={(e) => setSupportMsg(e.target.value)}
              placeholder="Describe an issue or feature question..."
              className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-primary)] p-2.5 text-xs"
            />
            <Button type="submit" size="sm" variant="outline">
              Send Message
            </Button>
          </form>
        </section>
      </div>

      {/* 9. LOGOUT */}
      <section className="budiq-card flex flex-wrap items-center justify-between gap-4 rounded-2xl p-6">
        <div>
          <h2 className="text-base font-bold">9. Sign Out</h2>
          <p className="text-xs text-[var(--text-secondary)]">End your current BUDIQ workspace session safely.</p>
        </div>
        <Button
          variant="danger"
          icon={<LogOut className="h-4 w-4" />}
          onClick={async () => {
            await logout();
            navigate('/login');
          }}
        >
          Log Out of BUDIQ
        </Button>
      </section>

      <ConfirmDialog
        open={deleteDialogOpen}
        title="Delete Demo Account & Local Data?"
        description="This clears your local BUDIQ demo session and progress. In production, this triggers a verified backend deletion request."
        confirmLabel="Confirm Delete"
        onConfirm={handleDeleteAccountConfirm}
        onClose={() => setDeleteDialogOpen(false)}
      />
    </div>
  );
}
