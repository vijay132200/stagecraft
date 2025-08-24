import React from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Database, ExternalLink, RefreshCw } from "lucide-react";

interface DatabaseErrorFallbackProps {
  error?: string;
  onRetry?: () => void;
}

export const DatabaseErrorFallback: React.FC<DatabaseErrorFallbackProps> = ({
  error,
  onRetry,
}) => {
  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center p-4">
      <div className="max-w-md w-full space-y-6">
        <Alert className="border-orange-600 bg-orange-900/20">
          <Database className="h-4 w-4 text-orange-400" />
          <AlertTitle className="text-orange-400">
            App Loading Issue
          </AlertTitle>
          <AlertDescription className="text-gray-300 mt-2">
            {error || "There was an issue loading the app. This might be a temporary problem."}
          </AlertDescription>
        </Alert>

        <div className="space-y-4">
          <div className="bg-gray-900 p-4 rounded-lg border border-gray-700">
            <h3 className="text-white font-semibold mb-2">
              Troubleshooting Steps:
            </h3>
            <ol className="text-sm text-gray-300 space-y-1 list-decimal list-inside">
              <li>Try refreshing the page</li>
              <li>Check your internet connection</li>
              <li>Clear browser cache and cookies</li>
              <li>Try in a different browser or incognito mode</li>
            </ol>
          </div>

          <div className="flex gap-2">
            {onRetry && (
              <Button onClick={onRetry} className="flex-1" variant="outline">
                <RefreshCw className="w-4 h-4 mr-2" />
                Try Again
              </Button>
            )}

            <Button
              onClick={() => window.location.reload()}
              className="flex-1"
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              Refresh Page
            </Button>
          </div>

          <div className="bg-gray-800 p-3 rounded text-center">
            <p className="text-sm text-gray-400">
              This app uses mock data and should work offline. If problems persist, 
              there might be a browser compatibility issue.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
