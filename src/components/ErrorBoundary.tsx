import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = {
    hasError: false,
    message: '',
  };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#0F0F12] px-4 text-[#F4F4F6]">
          <div className="max-w-md rounded-2xl border border-[#272730] bg-[#18181D] p-8 text-center">
            <h1 className="font-display text-xl font-bold text-[#F4F4F6]">
              Something went wrong
            </h1>
            <p className="mt-2 text-sm text-[#A1A1AA]">
              We encountered an unexpected error loading Car Capital. Please reload the page
              to continue.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 inline-flex h-11 items-center justify-center rounded-lg bg-[#E5A93C] px-5 text-sm font-semibold text-[#0F0F12] hover:bg-[#F0B94D]"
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
