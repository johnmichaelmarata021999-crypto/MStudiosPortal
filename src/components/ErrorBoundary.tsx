import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('M STUDIOS PORTAL ErrorBoundary:', error);
  }

  render() {
    if (this.state.hasError) {
      let parsedReason = this.state.errorMessage;
      try {
        const parsed = JSON.parse(this.state.errorMessage);
        if (parsed && parsed.error) {
          parsedReason = `${parsed.error} (${parsed.operationType} on ${parsed.path || 'database'})`;
        }
      } catch {
        // Non-JSON error message
      }

      return (
        <div className="min-h-dvh ms-ambient-canvas flex items-center justify-center p-6">
          <div className="ms-glass-surface rounded-3xl max-w-md w-full p-8 text-center">
            <p className="text-xs tracking-[0.2em] uppercase text-[#52525B] mb-2">
              M STUDIOS PORTAL
            </p>
            <h1 className="font-brand-serif text-3xl font-semibold text-[#09090B] mb-3">
              Something needs attention
            </h1>
            <p className="text-sm text-[#52525B] leading-relaxed mb-6 break-words">
              {parsedReason}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="ms-glass-button px-6 py-3 rounded-2xl text-sm font-medium text-[#09090B] min-h-[44px]"
            >
              Reload Portal
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
