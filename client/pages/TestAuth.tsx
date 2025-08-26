// Simple authentication test page
import React, { useState } from 'react';
import { supabase } from '../supabaseClient';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';

export default function TestAuth() {
  const [email, setEmail] = useState('test@example.com');
  const [password, setPassword] = useState('password123');
  const [name, setName] = useState('Test User');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  const testSignUp = async () => {
    setLoading(true);
    setResult(null);
    
    try {
      console.log('Testing sign up with:', { email, password, name });
      
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: name,
            role: 'client'
          }
        }
      });

      console.log('Sign up result:', { data, error });
      
      setResult({
        success: !error,
        data,
        error: error?.message,
        user: data.user,
        session: data.session
      });
    } catch (err: any) {
      console.error('Sign up exception:', err);
      setResult({
        success: false,
        error: err.message,
        exception: true
      });
    } finally {
      setLoading(false);
    }
  };

  const testSignIn = async () => {
    setLoading(true);
    setResult(null);
    
    try {
      console.log('Testing sign in with:', { email, password });
      
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      });

      console.log('Sign in result:', { data, error });
      
      setResult({
        success: !error,
        data,
        error: error?.message,
        user: data.user,
        session: data.session
      });
    } catch (err: any) {
      console.error('Sign in exception:', err);
      setResult({
        success: false,
        error: err.message,
        exception: true
      });
    } finally {
      setLoading(false);
    }
  };

  const testConnection = async () => {
    setLoading(true);
    setResult(null);
    
    try {
      console.log('Testing Supabase connection...');
      
      const { data, error } = await supabase.auth.getSession();
      
      console.log('Connection test result:', { data, error });
      
      setResult({
        success: !error,
        connection: 'success',
        session: data.session,
        error: error?.message
      });
    } catch (err: any) {
      console.error('Connection test exception:', err);
      setResult({
        success: false,
        connection: 'failed',
        error: err.message,
        exception: true
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 p-8">
      <div className="max-w-2xl mx-auto space-y-6">
        <Card className="bg-slate-800 border-slate-700">
          <CardHeader>
            <CardTitle className="text-white">Authentication Test</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-white mb-2">Name</label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="bg-slate-700 border-slate-600 text-white"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-white mb-2">Email</label>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-slate-700 border-slate-600 text-white"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-white mb-2">Password</label>
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="bg-slate-700 border-slate-600 text-white"
              />
            </div>
            
            <div className="flex gap-2">
              <Button 
                onClick={testConnection} 
                disabled={loading}
                className="bg-blue-600 hover:bg-blue-700"
              >
                Test Connection
              </Button>
              <Button 
                onClick={testSignUp} 
                disabled={loading}
                className="bg-green-600 hover:bg-green-700"
              >
                Test Sign Up
              </Button>
              <Button 
                onClick={testSignIn} 
                disabled={loading}
                className="bg-purple-600 hover:bg-purple-700"
              >
                Test Sign In
              </Button>
            </div>
          </CardContent>
        </Card>

        {result && (
          <Card className="bg-slate-800 border-slate-700">
            <CardHeader>
              <CardTitle className={`${result.success ? 'text-green-400' : 'text-red-400'}`}>
                Result: {result.success ? 'SUCCESS' : 'FAILED'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <pre className="text-sm text-white bg-slate-900 p-4 rounded overflow-auto">
                {JSON.stringify(result, null, 2)}
              </pre>
            </CardContent>
          </Card>
        )}

        <Card className="bg-slate-800 border-slate-700">
          <CardHeader>
            <CardTitle className="text-white">Environment Info</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-sm text-white space-y-2">
              <div>
                <strong>Supabase URL:</strong> {import.meta.env.VITE_SUPABASE_URL || 'Not set'}
              </div>
              <div>
                <strong>Supabase Key:</strong> {import.meta.env.VITE_SUPABASE_ANON_KEY ? 'Set' : 'Not set'}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
