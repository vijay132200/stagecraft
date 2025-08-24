import { AlertCircle, Database, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface EmptyStateMessageProps {
  title?: string;
  description?: string;
  showSetupInstructions?: boolean;
}

export function EmptyStateMessage({ 
  title = "No Data Found",
  description = "The database appears to be empty.",
  showSetupInstructions = true 
}: EmptyStateMessageProps) {
  return (
    <div className="text-center py-12 max-w-2xl mx-auto">
      <div className="w-16 h-16 mx-auto mb-4 bg-gray-700 rounded-full flex items-center justify-center">
        <Database className="w-8 h-8 text-gray-400" />
      </div>
      
      <h3 className="text-xl font-semibold text-gray-300 mb-2">
        {title}
      </h3>
      <p className="text-gray-400 mb-6">
        {description}
      </p>

      {showSetupInstructions && (
        <Alert className="border-orange-500 bg-orange-950/50 text-left mb-6">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle className="text-orange-300">Database Setup Required</AlertTitle>
          <AlertDescription className="text-orange-200 mt-2">
            Your Supabase database needs mock data to display experts and enable functionality.
          </AlertDescription>
        </Alert>
      )}

      <div className="grid md:grid-cols-2 gap-4 mb-6">
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg text-white flex items-center">
              <Database className="w-5 h-5 mr-2" />
              Quick Manual Setup
            </CardTitle>
            <CardDescription>
              Add data directly through Supabase interface (5 minutes)
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-0">
            <ol className="text-sm text-gray-300 space-y-1 mb-4">
              <li>1. Go to Supabase Dashboard</li>
              <li>2. Open Table Editor</li>
              <li>3. Add users to 'users' table</li>
              <li>4. Add experts to 'experts' table</li>
              <li>5. Refresh this page</li>
            </ol>
            <Button 
              variant="outline" 
              size="sm"
              className="w-full"
              onClick={() => window.open('https://app.supabase.com', '_blank')}
            >
              <ExternalLink className="w-4 h-4 mr-2" />
              Open Supabase
            </Button>
          </CardContent>
        </Card>

        <Card className="bg-gray-800 border-gray-700">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg text-white flex items-center">
              <Database className="w-5 h-5 mr-2" />
              SQL Script Method
            </CardTitle>
            <CardDescription>
              Run pre-made SQL script (2 minutes)
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-0">
            <ol className="text-sm text-gray-300 space-y-1 mb-4">
              <li>1. Go to Supabase Dashboard</li>
              <li>2. Open SQL Editor</li>
              <li>3. Copy content from mock-data.sql</li>
              <li>4. Paste and run the SQL</li>
              <li>5. Refresh this page</li>
            </ol>
            <Button 
              variant="outline" 
              size="sm"
              className="w-full"
              onClick={() => window.open('https://app.supabase.com', '_blank')}
            >
              <ExternalLink className="w-4 h-4 mr-2" />
              Open SQL Editor
            </Button>
          </CardContent>
        </Card>
      </div>

      <div className="bg-gray-800 p-4 rounded-lg text-left">
        <h4 className="text-white font-semibold mb-2 flex items-center">
          <AlertCircle className="w-4 h-4 mr-2" />
          Sample Data Includes:
        </h4>
        <ul className="text-sm text-gray-300 space-y-1">
          <li>• 8 Expert profiles (AI, Dance, Psychology, Business, etc.)</li>
          <li>• 11 User accounts (experts, admin, clients)</li>
          <li>• Sample bookings and interactions</li>
          <li>• Test login credentials for immediate use</li>
        </ul>
      </div>

      <div className="mt-6">
        <Button 
          onClick={() => window.location.reload()} 
          className="mr-4"
        >
          Refresh Page
        </Button>
        <Button 
          variant="outline"
          onClick={() => window.open('/QUICK_SETUP.md', '_blank')}
        >
          View Setup Guide
        </Button>
      </div>
    </div>
  );
}
