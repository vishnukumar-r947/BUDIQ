import { Suspense, lazy } from 'react';
import { Navigate, Outlet, Route, Routes, useLocation, useParams } from 'react-router-dom';
import { BudiqLogo } from '../components/common/BudiqLogo';
import { CinematicLogoIntro } from '../components/common/CinematicLogoIntro';
import { useAuth } from '../context/AuthContext';
import { AppLayout } from '../layouts/AppLayout';

const LandingPage = lazy(() => import('../pages/Landing/LandingPage'));
const LoginPage = lazy(() => import('../pages/Auth/LoginPage'));
const SignupPage = lazy(() => import('../pages/Auth/SignupPage'));
const ForgotPasswordPage = lazy(() => import('../pages/Auth/ForgotPasswordPage'));
const DashboardPage = lazy(() => import('../pages/Dashboard/DashboardPage'));

const BugDetectivePage = lazy(() => import('../pages/Tools/BugDetectivePage'));
const SecurityGuardianPage = lazy(() => import('../pages/Tools/SecurityGuardianPage'));
const PerformanceDoctorPage = lazy(() => import('../pages/Tools/PerformanceDoctorPage'));
const CodeTranslatorPage = lazy(() => import('../pages/Tools/CodeTranslatorPage'));
const CodeRepairPage = lazy(() => import('../pages/Tools/CodeRepairPage'));
const CodeHealthPage = lazy(() => import('../pages/Tools/CodeHealthPage'));

const AcademyOverviewPage = lazy(() => import('../pages/Academy/AcademyOverviewPage'));
const AcademyLanguagesPage = lazy(() => import('../pages/Academy/AcademyLanguagesPage'));
const AcademyLanguagePage = lazy(() => import('../pages/Academy/AcademyLanguagePage'));
const AcademyTopicPage = lazy(() => import('../pages/Academy/AcademyTopicPage'));
const AcademyPracticeHubPage = lazy(() =>
  import('../pages/Academy/AcademyHubs').then((m) => ({ default: m.AcademyPracticeHubPage }))
);
const AcademyAssessmentHubPage = lazy(() =>
  import('../pages/Academy/AcademyHubs').then((m) => ({ default: m.AcademyAssessmentHubPage }))
);

const AssistantPage = lazy(() => import('../pages/Assistant/AssistantPage'));
const RewardsPage = lazy(() => import('../pages/Rewards/RewardsPage'));
const SettingsPage = lazy(() => import('../pages/Settings/SettingsPage'));
const NotFoundPage = lazy(() => import('../pages/NotFound/NotFoundPage'));

function RouteLoader() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3">
      <BudiqLogo variant="icon" size="lg" />
      <p className="text-xs text-[var(--text-muted)]">Loading BUDIQ view…</p>
    </div>
  );
}

function ProtectedRoutes() {
  const { isAuthenticated, showIntro, completeIntro } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return (
    <>
      {showIntro && <CinematicLogoIntro onComplete={completeIntro} />}
      <Outlet />
    </>
  );
}

function AcademyTopicRouteWrapper() {
  const { language = '', topic = '' } = useParams();
  return <AcademyTopicPage key={`${language}:${topic}`} />;
}

export function AppRoutes() {
  return (
    <Suspense fallback={<RouteLoader />}>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />

        {/* Authenticated Application Routes */}
        <Route element={<ProtectedRoutes />}>
          <Route element={<AppLayout />}>
            <Route path="/dashboard" element={<DashboardPage />} />

            {/* Six AI Code Intelligence Tools */}
            <Route path="/tools/bug-detective" element={<BugDetectivePage />} />
            <Route path="/tools/security-guardian" element={<SecurityGuardianPage />} />
            <Route path="/tools/performance-doctor" element={<PerformanceDoctorPage />} />
            <Route path="/tools/code-translator" element={<CodeTranslatorPage />} />
            <Route path="/tools/code-repair" element={<CodeRepairPage />} />
            <Route path="/tools/code-health" element={<CodeHealthPage />} />

            {/* Programming Academy */}
            <Route path="/academy" element={<AcademyOverviewPage />} />
            <Route path="/academy/languages" element={<AcademyLanguagesPage />} />
            <Route path="/academy/practice" element={<AcademyPracticeHubPage />} />
            <Route path="/academy/assessment" element={<AcademyAssessmentHubPage />} />
            <Route path="/academy/:language" element={<AcademyLanguagePage />} />
            <Route path="/academy/:language/:topic" element={<AcademyTopicRouteWrapper />} />

            {/* Assistant, Rewards & Settings */}
            <Route path="/assistant" element={<AssistantPage />} />
            <Route path="/rewards" element={<RewardsPage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Route>
        </Route>

        {/* 404 Fallback */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}
