import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Home, LayoutDashboard } from 'lucide-react';
import { BudiqLogo } from '../../components/common/BudiqLogo';
import { Button } from '../../components/common/UIPrimitives';
import { useAuth } from '../../context/AuthContext';

export default function NotFoundPage() {
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    document.title = 'Page Not Found | BUDIQ';
  }, []);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[var(--bg-primary)] px-4 text-center text-[var(--text-primary)]">
      <BudiqLogo variant="primary" size="lg" />
      <p className="mt-8 font-mono text-sm font-bold tracking-[0.25em] text-[#EAAA00]">ERROR 404</p>
      <h1 className="mt-2 text-3xl font-bold sm:text-4xl">Route not found in BUDIQ</h1>
      <p className="mt-3 max-w-md text-sm text-[var(--text-secondary)]">
        The page you requested may have moved or does not exist. Return to your workspace or the
        BUDIQ home page.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link to="/">
          <Button variant="outline" icon={<Home className="h-4 w-4" />}>
            Public Home
          </Button>
        </Link>
        {isAuthenticated ? (
          <Link to="/dashboard">
            <Button icon={<LayoutDashboard className="h-4 w-4" />}>Return to Dashboard</Button>
          </Link>
        ) : (
          <Link to="/login">
            <Button icon={<ArrowLeft className="h-4 w-4" />}>Go to Login</Button>
          </Link>
        )}
      </div>
    </div>
  );
}
