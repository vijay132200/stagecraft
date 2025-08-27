import React from "react";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertTriangle, RefreshCw } from "lucide-react";

interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
}

interface ErrorBoundaryProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export class ErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error("ErrorBoundary caught an error:", error, errorInfo);

    // Handle specific DOM errors that are common in development
    if (
      error.message.includes("removeChild") ||
      error.message.includes("NotFoundError")
    ) {
      console.warn(
        "DOM manipulation error detected - this is usually harmless in development",
      );

      // Auto-recover from DOM errors after a short delay
      setTimeout(() => {
        this.setState({ hasError: false, error: undefined });
      }, 1000);
    }
  }

  handleReset = () => {
    this.setState({ hasError: false, error: undefined });
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="min-h-screen bg-black text-white flex items-center justify-center p-4">
          <div className="max-w-md w-full">
            <Alert className="border-red-600 bg-red-900/20">
              <AlertTriangle className="h-4 w-4 text-red-400" />
              <AlertTitle className="text-red-400">
                Something went wrong
              </AlertTitle>
              <AlertDescription className="text-gray-300 mt-2">
                {this.state.error?.message || "An unexpected error occurred"}
              </AlertDescription>
            </Alert>

            <div className="mt-4 space-y-2">
              <Button
                onClick={this.handleReset}
                className="w-full"
                variant="outline"
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                Reload Page
              </Button>

              <Button
                onClick={() =>
                  this.setState({ hasError: false, error: undefined })
                }
                className="w-full"
                variant="ghost"
              >
                Try Again
              </Button>
            </div>

            {import.meta.env.DEV && (
              <details className="mt-4 text-xs text-gray-400">
                <summary className="cursor-pointer">
                  Error Details (Development)
                </summary>
                <pre className="mt-2 whitespace-pre-wrap break-all">
                  {this.state.error?.stack}
                </pre>
                <div className="mt-2 text-yellow-400 text-xs">
                  {this.state.error?.message?.includes("removeChild") && (
                    <p>
                      💡 DOM removal errors are common during hot reloading and
                      usually harmless.
                    </p>
                  )}
                </div>
              </details>
            )}
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

// Hook version for functional components
export function useErrorHandler() {
  const [error, setError] = React.useState<Error | null>(null);

  const resetError = () => setError(null);

  const handleError = React.useCallback((error: Error) => {
    console.error("Error caught by useErrorHandler:", error);
    setError(error);
  }, []);

  if (error) {
    throw error; // This will be caught by the nearest ErrorBoundary
  }

  return { handleError, resetError };
}
