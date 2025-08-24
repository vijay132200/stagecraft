import React from "react";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertTriangle, RefreshCw } from "lucide-react";

interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
  errorInfo?: React.ErrorInfo;
  errorId?: string;
}

interface ErrorBoundaryProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
  onError?: (error: Error, errorInfo: React.ErrorInfo) => void;
}

export class ErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  private retryTimeoutId: NodeJS.Timeout | null = null;

  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      errorId: this.generateErrorId(),
    };
  }

  generateErrorId = () => {
    return `error_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  };

  static getDerivedStateFromError(error: Error): Partial<ErrorBoundaryState> {
    return {
      hasError: true,
      error,
      errorId: `error_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error("ErrorBoundary caught an error:", error, errorInfo);

    this.setState({
      errorInfo,
    });

    // Call custom error handler if provided
    if (this.props.onError) {
      try {
        this.props.onError(error, errorInfo);
      } catch (handlerError) {
        console.error("Error handler failed:", handlerError);
      }
    }

    // Auto-retry for certain types of errors
    if (this.shouldAutoRetry(error)) {
      this.retryTimeoutId = setTimeout(() => {
        console.log("Auto-retrying after error:", error.message);
        this.handleRetry();
      }, 3000);
    }
  }

  componentWillUnmount() {
    if (this.retryTimeoutId) {
      clearTimeout(this.retryTimeoutId);
    }
  }

  shouldAutoRetry = (error: Error): boolean => {
    // Auto-retry for network errors, chunk load errors, etc.
    return (
      error.message.includes("Loading chunk") ||
      error.message.includes("Network") ||
      error.message.includes("fetch")
    );
  };

  handleRetry = () => {
    this.setState({
      hasError: false,
      error: undefined,
      errorInfo: undefined,
      errorId: this.generateErrorId(),
    });
  };

  getErrorType = (error?: Error): string => {
    if (!error) return "Unknown";

    if (
      error.message.includes("ChunkLoadError") ||
      error.message.includes("Loading chunk")
    ) {
      return "Chunk Load Error";
    }
    if (error.message.includes("Network") || error.message.includes("fetch")) {
      return "Network Error";
    }
    if (error.message.includes("removeChild")) {
      return "DOM Error";
    }
    if (error.name === "TypeError") {
      return "Type Error";
    }
    if (error.name === "ReferenceError") {
      return "Reference Error";
    }

    return error.name || "Runtime Error";
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      const errorType = this.getErrorType(this.state.error);
      const isNetworkError =
        errorType.includes("Network") || errorType.includes("Chunk");

      return (
        <div className="min-h-screen bg-black text-white flex items-center justify-center p-4">
          <div className="max-w-md w-full">
            <Alert
              className={`border-red-600 bg-red-900/20 ${isNetworkError ? "border-orange-600 bg-orange-900/20" : ""}`}
            >
              <AlertTriangle
                className={`h-4 w-4 ${isNetworkError ? "text-orange-400" : "text-red-400"}`}
              />
              <AlertTitle
                className={`${isNetworkError ? "text-orange-400" : "text-red-400"}`}
              >
                {isNetworkError ? "Connection Issue" : "Something went wrong"}
              </AlertTitle>
              <AlertDescription className="text-gray-300 mt-2">
                <div className="space-y-1">
                  <p className="font-medium text-sm text-gray-200">
                    {errorType}
                  </p>
                  <p className="text-sm">
                    {isNetworkError
                      ? "Unable to load application resources. Please check your internet connection."
                      : this.state.error?.message ||
                        "An unexpected error occurred"}
                  </p>
                  {this.state.errorId && (
                    <p className="text-xs text-gray-500 mt-2">
                      Error ID: {this.state.errorId}
                    </p>
                  )}
                </div>
              </AlertDescription>
            </Alert>

            <div className="mt-4 space-y-2">
              <Button
                onClick={() => window.location.reload()}
                className="w-full"
                variant="outline"
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                {isNetworkError ? "Reload Application" : "Reload Page"}
              </Button>

              <Button
                onClick={this.handleRetry}
                className="w-full"
                variant="ghost"
              >
                Try Again
              </Button>

              {isNetworkError && (
                <Button
                  onClick={() => (window.location.href = "/")}
                  className="w-full"
                  variant="secondary"
                  size="sm"
                >
                  Go to Homepage
                </Button>
              )}
            </div>

            {process.env.NODE_ENV === "development" && (
              <details className="mt-4 text-xs text-gray-400">
                <summary className="cursor-pointer hover:text-gray-300">
                  Error Details (Development)
                </summary>
                <div className="mt-2 space-y-2 text-xs">
                  <div>
                    <strong>Error:</strong>
                    <pre className="mt-1 whitespace-pre-wrap break-all bg-gray-800 p-2 rounded">
                      {this.state.error?.stack || this.state.error?.message}
                    </pre>
                  </div>
                  {this.state.errorInfo && (
                    <div>
                      <strong>Component Stack:</strong>
                      <pre className="mt-1 whitespace-pre-wrap break-all bg-gray-800 p-2 rounded">
                        {this.state.errorInfo.componentStack}
                      </pre>
                    </div>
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
