import { AlertCircle, Database, ExternalLink, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface EmptyStateMessageProps {
  title?: string;
  description?: string;
  showSetupInstructions?: boolean;
}

export function EmptyStateMessage({
  title = "No Data Found",
  description = "No content available at the moment.",
  showSetupInstructions = true,
}: EmptyStateMessageProps) {
  return (
    <div className="text-center py-12 max-w-2xl mx-auto">
      <div className="w-16 h-16 mx-auto mb-4 bg-gray-700 rounded-full flex items-center justify-center">
        <Database className="w-8 h-8 text-gray-400" />
      </div>

      <h3 className="text-xl font-semibold text-gray-300 mb-2">{title}</h3>
      <p className="text-gray-400 mb-6">{description}</p>

      {showSetupInstructions && (
        <Alert className="border-blue-500 bg-blue-950/50 text-left mb-6">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle className="text-blue-300">
            Mock Data System Active
          </AlertTitle>
          <AlertDescription className="text-blue-200 mt-2">
            This app is running with built-in mock data. If you're not seeing
            content, try refreshing the page or checking your browser console
            for errors.
          </AlertDescription>
        </Alert>
      )}

      <div className="grid md:grid-cols-2 gap-4 mb-6">
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg text-white flex items-center">
              <Database className="w-5 h-5 mr-2" />
              Mock Data Included
            </CardTitle>
            <CardDescription>
              The app includes comprehensive mock data for testing
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="text-sm text-gray-300 space-y-1 mb-4">
              <p>Built-in mock data includes:</p>
              <ul className="list-disc list-inside mt-2">
                <li>6 Expert profiles across different fields</li>
                <li>User accounts and authentication</li>
                <li>Booking system with sample requests</li>
                <li>Admin dashboard with analytics</li>
              </ul>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="w-full"
              onClick={() => window.location.reload()}
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              Refresh Page
            </Button>
          </CardContent>
        </Card>

        <Card className="bg-gray-800 border-gray-700">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg text-white flex items-center">
              <Database className="w-5 h-5 mr-2" />
              View Source Code
            </CardTitle>
            <CardDescription>
              Explore how the mock data system works
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="text-sm text-gray-300 space-y-1 mb-4">
              <p>Check out the mock data files:</p>
              <ul className="list-disc list-inside mt-2">
                <li>shared/mockData.ts - Expert profiles</li>
                <li>shared/mockAuth.ts - Authentication system</li>
                <li>shared/completeDatabase.ts - Database logic</li>
                <li>shared/mockIntegration.ts - API integration</li>
              </ul>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="w-full"
              onClick={() => window.open("https://github.com", "_blank")}
            >
              <ExternalLink className="w-4 h-4 mr-2" />
              View on GitHub
            </Button>
          </CardContent>
        </Card>
      </div>

      <div className="bg-gray-800 p-4 rounded-lg text-left">
        <h4 className="text-white font-semibold mb-2 flex items-center">
          <AlertCircle className="w-4 h-4 mr-2" />
          Mock Data Features:
        </h4>
        <ul className="text-sm text-gray-300 space-y-1">
          <li>• 6+ Expert profiles (AI, Dance, Psychology, Business, etc.)</li>
          <li>• Mock user registration and authentication</li>
          <li>• Functional booking system with mock data</li>
          <li>• Admin dashboard with mock analytics</li>
          <li>• Fully working search and filtering</li>
          <li>• No external database dependencies</li>
        </ul>
      </div>

      <div className="mt-6">
        <Button onClick={() => window.location.reload()} className="mr-4">
          <RefreshCw className="w-4 h-4 mr-2" />
          Refresh Page
        </Button>
        <Button
          variant="outline"
          onClick={() => (window.location.href = "/directory")}
        >
          Browse Experts
        </Button>
      </div>
    </div>
  );
}
