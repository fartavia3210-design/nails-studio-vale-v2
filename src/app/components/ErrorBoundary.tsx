import { Component, type ReactNode, type ErrorInfo } from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<{ children: ReactNode; fallback?: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="min-h-screen flex items-center justify-center p-4 bg-[var(--bg)]">
          <div className="bg-white rounded-2xl p-8 max-w-md w-full shadow-[var(--shadow-card)] text-center">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-[var(--danger-bg)] flex items-center justify-center">
              <svg className="w-8 h-8 text-[var(--danger-text)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <h2 className="text-xl font-bold text-[var(--text)] mb-2">Algo salió mal</h2>
            <p className="text-[var(--text-muted)] mb-6">La aplicación encontró un error inesperado.</p>
            <button
              onClick={() => window.location.reload()}
              className="w-full bg-[var(--primary)] text-white py-3 rounded-xl font-bold shadow-[var(--shadow-brand)]"
            >
              Recargar aplicación
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}