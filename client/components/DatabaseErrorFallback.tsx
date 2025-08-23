import React from 'react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Database, ExternalLink, RefreshCw } from 'lucide-react';

interface DatabaseErrorFallbackProps {
  error?: string;
  onRetry?: () => void;
}

export const DatabaseErrorFallback: React.FC<DatabaseErrorFallbackProps> = ({ 
  error, 
  onRetry 
}) => {
  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center p-4">
      <div className="max-w-md w-full space-y-6">
        <Alert className="border-orange-600 bg-orange-900/20">
          <Database className="h-4 w-4 text-orange-400" />
          <AlertTitle className="text-orange-400">Database Setup Required</AlertTitle>
          <AlertDescription className="text-gray-300 mt-2">
            {error || 'The database tables haven\'t been set up yet.'}
          </AlertDescription>
        </Alert>
        
        <div className="space-y-4">
          <div className="bg-gray-900 p-4 rounded-lg border border-gray-700">
            <h3 className="text-white font-semibold mb-2">Quick Setup Steps:</h3>
            <ol className="text-sm text-gray-300 space-y-1 list-decimal list-inside">
              <li>Go to your Supabase dashboard</li>
              <li>Open the SQL Editor</li>
              <li>Run the database/schema.sql file</li>
              <li>Refresh this page</li>
            </ol>
          </div>
          
          <div className="flex gap-2">
            {onRetry && (
              <Button 
                onClick={onRetry} 
                className="flex-1"
                variant="outline"
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                Try Again
              </Button>
            )}
            
            <Button 
              onClick={() => window.open('https://supabase.com', '_blank')} 
              className="flex-1"
            >
              <ExternalLink className="w-4 h-4 mr-2" />
              Open Supabase
            </Button>
          </div>
          
          <div className="text-center">
            <Button 
              onClick={() => window.location.reload()} 
              variant="ghost"
              size="sm"
            >
              Continue without database (limited features)
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
