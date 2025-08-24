import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AlertCircle, CheckCircle, Database, Users, UserCheck, Calendar, Loader2 } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { initializeSupabaseData } from '@shared/initializeDatabase';

export default function InitializeData() {
  const [isInitializing, setIsInitializing] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [logs, setLogs] = useState<string[]>([]);

  const addLog = (message: string) => {
    setLogs(prev => [...prev, `${new Date().toLocaleTimeString()}: ${message}`]);
  };

  const runInitialization = async () => {
    setIsInitializing(true);
    setResult(null);
    setLogs([]);
    
    try {
      addLog('Starting comprehensive mock data initialization...');
      
      // Override console.log to capture logs
      const originalLog = console.log;
      console.log = (...args) => {
        addLog(args.join(' '));
        originalLog.apply(console, args);
      };

      const initResult = await initializeSupabaseData();
      
      // Restore console.log
      console.log = originalLog;
      
      setResult(initResult);
      
      if (initResult.success) {
        addLog('✅ Initialization completed successfully!');
      } else {
        addLog(`❌ Initialization failed: ${initResult.error}`);
      }
    } catch (error: any) {
      addLog(`❌ Unexpected error: ${error.message}`);
      setResult({ success: false, error: error.message });
    } finally {
      setIsInitializing(false);
    }
  };

  const runEnhancedInitialization = async () => {
    setIsInitializing(true);
    setResult(null);
    setLogs([]);
    
    try {
      addLog('Starting enhanced mock data initialization...');
      
      // Import the enhanced initialization script dynamically
      const { initializeMockData } = await import('../../scripts/initializeMockData');
      
      // Override console.log to capture logs
      const originalLog = console.log;
      console.log = (...args) => {
        addLog(args.join(' '));
        originalLog.apply(console, args);
      };

      const initResult = await initializeMockData();
      
      // Restore console.log
      console.log = originalLog;
      
      setResult(initResult);
      
      if (initResult.success) {
        addLog('✅ Enhanced initialization completed successfully!');
      } else {
        addLog(`❌ Enhanced initialization failed: ${initResult.error}`);
      }
    } catch (error: any) {
      addLog(`❌ Unexpected error: ${error.message}`);
      setResult({ success: false, error: error.message });
    } finally {
      setIsInitializing(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold stagecraft-brand mb-4">
            Database Initialization
          </h1>
          <p className="text-gray-300 text-lg">
            Initialize your Supabase database with comprehensive mock data
          </p>
        </div>

        <Alert className="border-blue-500 bg-blue-950/50">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Important Information</AlertTitle>
          <AlertDescription>
            This tool will populate your database with sample experts, users, and bookings. 
            Use this only for development and testing purposes. If your database already contains data, 
            the initialization will be skipped to prevent conflicts.
          </AlertDescription>
        </Alert>

        <div className="grid md:grid-cols-2 gap-6">
          <Card className="bg-gray-900 border-gray-700">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Database className="h-5 w-5" />
                Basic Initialization
              </CardTitle>
              <CardDescription>
                Initialize with basic sample data (4 experts, 3 users)
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Badge variant="secondary" className="mr-2">
                  <Users className="h-3 w-3 mr-1" />
                  3 Users
                </Badge>
                <Badge variant="secondary" className="mr-2">
                  <UserCheck className="h-3 w-3 mr-1" />
                  4 Experts
                </Badge>
              </div>
              <Button 
                onClick={runInitialization}
                disabled={isInitializing}
                className="w-full"
                variant="outline"
              >
                {isInitializing ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Initializing...
                  </>
                ) : (
                  'Run Basic Initialization'
                )}
              </Button>
            </CardContent>
          </Card>

          <Card className="bg-gray-900 border-gray-700">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Database className="h-5 w-5" />
                Enhanced Initialization
              </CardTitle>
              <CardDescription>
                Initialize with comprehensive mock data (8 experts, 11 users, bookings)
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Badge variant="secondary" className="mr-2">
                  <Users className="h-3 w-3 mr-1" />
                  11 Users
                </Badge>
                <Badge variant="secondary" className="mr-2">
                  <UserCheck className="h-3 w-3 mr-1" />
                  8 Experts
                </Badge>
                <Badge variant="secondary" className="mr-2">
                  <Calendar className="h-3 w-3 mr-1" />
                  Sample Bookings
                </Badge>
              </div>
              <Button 
                onClick={runEnhancedInitialization}
                disabled={isInitializing}
                className="w-full bg-blue-600 hover:bg-blue-700"
              >
                {isInitializing ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Initializing...
                  </>
                ) : (
                  'Run Enhanced Initialization'
                )}
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Results Display */}
        {result && (
          <Card className="bg-gray-900 border-gray-700">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                {result.success ? (
                  <CheckCircle className="h-5 w-5 text-green-500" />
                ) : (
                  <AlertCircle className="h-5 w-5 text-red-500" />
                )}
                Initialization Result
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Alert className={result.success ? 'border-green-500 bg-green-950/50' : 'border-red-500 bg-red-950/50'}>
                <AlertDescription>
                  {result.message || (result.success ? 'Initialization completed successfully!' : 'Initialization failed')}
                  {result.error && ` - ${result.error}`}
                </AlertDescription>
              </Alert>

              {result.success && result.data && (
                <div className="mt-4 grid grid-cols-2 gap-4">
                  <div className="text-center p-3 bg-gray-800 rounded">
                    <div className="text-2xl font-bold text-blue-400">{result.data.users || 'N/A'}</div>
                    <div className="text-sm text-gray-400">Users Created</div>
                  </div>
                  <div className="text-center p-3 bg-gray-800 rounded">
                    <div className="text-2xl font-bold text-green-400">{result.data.experts || 'N/A'}</div>
                    <div className="text-sm text-gray-400">Experts Created</div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Logs Display */}
        {logs.length > 0 && (
          <Card className="bg-gray-900 border-gray-700">
            <CardHeader>
              <CardTitle>Initialization Logs</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="bg-gray-950 rounded p-4 max-h-60 overflow-y-auto">
                <pre className="text-sm text-gray-300 whitespace-pre-wrap">
                  {logs.join('\n')}
                </pre>
              </div>
            </CardContent>
          </Card>
        )}

        <Card className="bg-gray-900 border-gray-700">
          <CardHeader>
            <CardTitle>What gets created?</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h4 className="font-semibold mb-2">Sample Expert Profiles:</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                <div>• Dr. Sarah Chen (AI & Technology)</div>
                <div>• Maria Rodriguez (Dance & Arts)</div>
                <div>• Prof. James Wilson (Mental Health)</div>
                <div>• Priya Sharma (Business)</div>
                <div>• Dr. Michael Thompson (Health & Wellness)</div>
                <div>• Dr. Elena Kowalski (Science)</div>
                <div>• Prof. David Kim (Education)</div>
                <div>• Sophie Martin (Arts & Culture)</div>
              </div>
            </div>
            
            <div>
              <h4 className="font-semibold mb-2">Test Accounts:</h4>
              <div className="text-sm space-y-1">
                <div>• Admin: admin@stagecraft.com / admin123</div>
                <div>• Client: john.doe@company.com / client123</div>
                <div>• All experts use password: expert123</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
