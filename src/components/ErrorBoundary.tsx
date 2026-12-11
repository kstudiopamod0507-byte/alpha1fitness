import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#09090B] text-zinc-950 dark:text-[#FAFAFA] flex items-center justify-center px-6">
          <div className="max-w-lg w-full border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#121215] p-8 rounded-lg">
            <h1 className="font-display text-3xl font-bold tracking-tight text-zinc-950 dark:text-white mb-3">
              Unable to load view
            </h1>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-6 break-words">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 bg-[#DC2626] hover:bg-[#B91C1C] text-white text-sm font-semibold rounded-md transition-colors"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
