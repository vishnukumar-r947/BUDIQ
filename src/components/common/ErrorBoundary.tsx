import { Component, type ErrorInfo, type ReactNode } from 'react';
import { BudiqLogo } from './BudiqLogo';
import { Button } from './UIPrimitives';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || 'Unexpected application error' };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('BUDIQ ErrorBoundary caught error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-[var(--bg-primary)] px-4 text-center text-[var(--text-primary)]">
          <BudiqLogo variant="primary" size="lg" />
          <h1 className="mt-6 text-2xl font-bold">Something went wrong</h1>
          <p className="mt-2 max-w-md text-sm text-[var(--text-secondary)]">{this.state.message}</p>
          <div className="mt-6 flex gap-3">
            <Button onClick={() => window.location.assign('/dashboard')}>Reload Dashboard</Button>
            <Button variant="outline" onClick={() => window.location.assign('/')}>
              Return Home
            </Button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
