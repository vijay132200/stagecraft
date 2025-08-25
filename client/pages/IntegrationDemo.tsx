// Comprehensive Supabase + Builder.io Integration Demo
import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { BuilderContentSync, BuilderContentForm, BuilderContentList, BuilderPerformanceMonitor } from '../components/builder/BuilderSupabaseSync';
import { ExpertsList, UserBookingsList, AnalyticsDashboard } from '../components/builder/BuilderDataDisplay';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Badge } from '../components/ui/badge';
import { 
  Database, 
  Zap, 
  Users, 
  Shield, 
  BarChart3, 
  Sync, 
  Cloud,
  Smartphone,
  Globe,
  Lock
} from 'lucide-react';
import { toast } from 'sonner';

export default function IntegrationDemo() {
  const { user, isAuthenticated, signIn, signUp, signOut, profile } = useAuth();
  const [activeDemo, setActiveDemo] = useState('overview');

  // Demo authentication form state
  const [authForm, setAuthForm] = useState({
    email: 'demo@example.com',
    password: 'demo123456',
    full_name: 'Demo User'
  });

  const features = [
    {
      icon: <Database className="h-8 w-8" />,
      title: 'Real-time Database',
      description: 'Live synchronization between Supabase and Builder.io',
      status: 'active'
    },
    {
      icon: <Shield className="h-8 w-8" />,
      title: 'Row Level Security',
      description: 'Advanced permissions and role-based access control',
      status: 'active'
    },
    {
      icon: <Zap className="h-8 w-8" />,
      title: 'Optimistic Updates',
      description: 'Instant UI updates with background synchronization',
      status: 'active'
    },
    {
      icon: <Users className="h-8 w-8" />,
      title: 'Multi-user Support',
      description: 'Collaborative editing with conflict resolution',
      status: 'active'
    },
    {
      icon: <BarChart3 className="h-8 w-8" />,
      title: 'Performance Analytics',
      description: 'Built-in monitoring and optimization',
      status: 'active'
    },
    {
      icon: <Cloud className="h-8 w-8" />,
      title: 'Scalable Architecture',
      description: 'Auto-scaling infrastructure with global CDN',
      status: 'active'
    }
  ];

  const authFeatures = [
    'OAuth Integration (Google, GitHub, Discord)',
    'Password Reset with Email',
    'Role-based Access Control', 
    'Session Management',
    'Multi-factor Authentication Ready',
    'Activity Logging'
  ];

  const realTimeFeatures = [
    'Live Content Synchronization',
    'User Presence Indicators', 
    'Collaborative Editing',
    'Push Notifications',
    'Conflict Resolution',
    'Offline Support'
  ];

  const performanceFeatures = [
    'Intelligent Caching',
    'Connection Pooling',
    'Query Optimization',
    'CDN Integration',
    'Lazy Loading',
    'Bundle Splitting'
  ];

  const handleDemoSignIn = async () => {
    try {
      const result = await signIn(authForm.email, authForm.password);
      if (result.error) {
        // If sign in fails, try to sign up
        const signUpResult = await signUp(authForm.email, authForm.password, {
          full_name: authForm.full_name
        });
        if (signUpResult.error) {
          toast.error('Demo authentication failed');
        } else {
          toast.success('Demo account created and signed in!');
        }
      } else {
        toast.success('Signed in successfully!');
      }
    } catch (error) {
      toast.error('Authentication error');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-5xl md:text-6xl font-bold text-white mb-6 bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
            Supabase + Builder.io
          </h1>
          <p className="text-xl text-gray-300 mb-8 max-w-3xl mx-auto">
            Comprehensive integration with real-time synchronization, advanced authentication,
            and performance optimization for scalable web applications.
          </p>
          
          <div className="flex flex-wrap justify-center gap-2 mb-8">
            <Badge className="bg-green-500/20 text-green-400 border-green-500/30">
              <Globe className="w-4 h-4 mr-1" />
              Production Ready
            </Badge>
            <Badge className="bg-blue-500/20 text-blue-400 border-blue-500/30">
              <Zap className="w-4 h-4 mr-1" />
              Real-time
            </Badge>
            <Badge className="bg-purple-500/20 text-purple-400 border-purple-500/30">
              <Lock className="w-4 h-4 mr-1" />
              Secure
            </Badge>
            <Badge className="bg-orange-500/20 text-orange-400 border-orange-500/30">
              <Smartphone className="w-4 h-4 mr-1" />
              Responsive
            </Badge>
          </div>
        </div>

        {/* Authentication Demo */}
        {!isAuthenticated ? (
          <Card className="max-w-md mx-auto mb-12 bg-slate-800/50 border-slate-700">
            <CardHeader>
              <CardTitle className="text-white text-center">Try the Demo</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Email
                </label>
                <input
                  type="email"
                  value={authForm.email}
                  onChange={(e) => setAuthForm(prev => ({ ...prev, email: e.target.value }))}
                  className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Password
                </label>
                <input
                  type="password"
                  value={authForm.password}
                  onChange={(e) => setAuthForm(prev => ({ ...prev, password: e.target.value }))}
                  className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white"
                />
              </div>
              <Button onClick={handleDemoSignIn} className="w-full">
                Try Demo Account
              </Button>
              <p className="text-xs text-gray-400 text-center">
                Creates a demo account if it doesn't exist
              </p>
            </CardContent>
          </Card>
        ) : (
          <Card className="max-w-md mx-auto mb-12 bg-slate-800/50 border-slate-700">
            <CardContent className="p-6 text-center">
              <div className="text-green-400 mb-2">
                ✓ Authenticated as {profile?.full_name || user?.email}
              </div>
              <div className="text-sm text-gray-400 mb-4">
                Role: <Badge>{profile?.role || 'user'}</Badge>
              </div>
              <Button onClick={signOut} variant="outline" size="sm">
                Sign Out
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {features.map((feature, index) => (
            <Card key={index} className="bg-slate-800/50 border-slate-700 hover:bg-slate-800/70 transition-colors">
              <CardContent className="p-6">
                <div className="flex items-center mb-4">
                  <div className="text-blue-400 mr-3">
                    {feature.icon}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-white">{feature.title}</h3>
                    <Badge 
                      variant="outline" 
                      className="text-xs text-green-400 border-green-400 mt-1"
                    >
                      {feature.status}
                    </Badge>
                  </div>
                </div>
                <p className="text-gray-300 text-sm">{feature.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Interactive Demo Tabs */}
        <Card className="bg-slate-800/50 border-slate-700">
          <CardHeader>
            <CardTitle className="text-white text-center">Interactive Integration Demo</CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs value={activeDemo} onValueChange={setActiveDemo} className="w-full">
              <TabsList className="grid w-full grid-cols-5 bg-slate-700">
                <TabsTrigger value="overview" className="text-xs">Overview</TabsTrigger>
                <TabsTrigger value="auth" className="text-xs">Authentication</TabsTrigger>
                <TabsTrigger value="realtime" className="text-xs">Real-time</TabsTrigger>
                <TabsTrigger value="content" className="text-xs">Content</TabsTrigger>
                <TabsTrigger value="performance" className="text-xs">Performance</TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="space-y-6 mt-6">
                <div className="text-center">
                  <h3 className="text-2xl font-bold text-white mb-4">
                    Complete Integration Architecture
                  </h3>
                  <p className="text-gray-300 max-w-2xl mx-auto mb-8">
                    This demonstration showcases a production-ready integration between 
                    Supabase and Builder.io with advanced features for modern web applications.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div>
                    <h4 className="text-lg font-semibold text-white mb-4">Database Features</h4>
                    <ul className="space-y-2">
                      <li className="flex items-center text-gray-300">
                        <span className="w-2 h-2 bg-green-400 rounded-full mr-3"></span>
                        Row Level Security (RLS)
                      </li>
                      <li className="flex items-center text-gray-300">
                        <span className="w-2 h-2 bg-green-400 rounded-full mr-3"></span>
                        Real-time Subscriptions
                      </li>
                      <li className="flex items-center text-gray-300">
                        <span className="w-2 h-2 bg-green-400 rounded-full mr-3"></span>
                        Automatic Triggers
                      </li>
                      <li className="flex items-center text-gray-300">
                        <span className="w-2 h-2 bg-green-400 rounded-full mr-3"></span>
                        Performance Indexes
                      </li>
                    </ul>
                  </div>

                  <div>
                    <h4 className="text-lg font-semibold text-white mb-4">Frontend Features</h4>
                    <ul className="space-y-2">
                      <li className="flex items-center text-gray-300">
                        <span className="w-2 h-2 bg-blue-400 rounded-full mr-3"></span>
                        Optimistic Updates
                      </li>
                      <li className="flex items-center text-gray-300">
                        <span className="w-2 h-2 bg-blue-400 rounded-full mr-3"></span>
                        Intelligent Caching
                      </li>
                      <li className="flex items-center text-gray-300">
                        <span className="w-2 h-2 bg-blue-400 rounded-full mr-3"></span>
                        Error Boundaries
                      </li>
                      <li className="flex items-center text-gray-300">
                        <span className="w-2 h-2 bg-blue-400 rounded-full mr-3"></span>
                        TypeScript Support
                      </li>
                    </ul>
                  </div>
                </div>

                {isAuthenticated && (
                  <div className="mt-8">
                    <AnalyticsDashboard />
                  </div>
                )}
              </TabsContent>

              <TabsContent value="auth" className="space-y-6 mt-6">
                <div className="text-center mb-6">
                  <h3 className="text-2xl font-bold text-white mb-4">
                    Advanced Authentication System
                  </h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Card className="bg-slate-700/50 border-slate-600">
                    <CardHeader>
                      <CardTitle className="text-white">Authentication Features</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-2">
                        {authFeatures.map((feature, index) => (
                          <li key={index} className="flex items-center text-gray-300">
                            <span className="w-2 h-2 bg-green-400 rounded-full mr-3"></span>
                            {feature}
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>

                  <Card className="bg-slate-700/50 border-slate-600">
                    <CardHeader>
                      <CardTitle className="text-white">Current Session</CardTitle>
                    </CardHeader>
                    <CardContent>
                      {isAuthenticated ? (
                        <div className="space-y-3">
                          <div>
                            <label className="text-sm text-gray-400">Email:</label>
                            <div className="text-white">{user?.email}</div>
                          </div>
                          <div>
                            <label className="text-sm text-gray-400">Role:</label>
                            <div className="text-white">
                              <Badge>{profile?.role || 'user'}</Badge>
                            </div>
                          </div>
                          <div>
                            <label className="text-sm text-gray-400">Last Login:</label>
                            <div className="text-white text-sm">
                              {profile?.last_login ? 
                                new Date(profile.last_login).toLocaleString() : 
                                'Current session'
                              }
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="text-gray-400">
                          Sign in to view session details
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              <TabsContent value="realtime" className="space-y-6 mt-6">
                <div className="text-center mb-6">
                  <h3 className="text-2xl font-bold text-white mb-4">
                    Real-time Synchronization
                  </h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Card className="bg-slate-700/50 border-slate-600">
                    <CardHeader>
                      <CardTitle className="text-white">Real-time Features</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-2">
                        {realTimeFeatures.map((feature, index) => (
                          <li key={index} className="flex items-center text-gray-300">
                            <span className="w-2 h-2 bg-purple-400 rounded-full mr-3"></span>
                            {feature}
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>

                  <div className="space-y-4">
                    {isAuthenticated && <BuilderContentSync />}
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="content" className="space-y-6 mt-6">
                <div className="text-center mb-6">
                  <h3 className="text-2xl font-bold text-white mb-4">
                    Content Management System
                  </h3>
                </div>

                {isAuthenticated ? (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <BuilderContentForm />
                    <BuilderContentList limit={5} />
                  </div>
                ) : (
                  <Card className="bg-slate-700/50 border-slate-600">
                    <CardContent className="p-8 text-center">
                      <div className="text-gray-400">
                        Sign in to access the content management system
                      </div>
                    </CardContent>
                  </Card>
                )}
              </TabsContent>

              <TabsContent value="performance" className="space-y-6 mt-6">
                <div className="text-center mb-6">
                  <h3 className="text-2xl font-bold text-white mb-4">
                    Performance Optimization
                  </h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Card className="bg-slate-700/50 border-slate-600">
                    <CardHeader>
                      <CardTitle className="text-white">Optimization Features</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-2">
                        {performanceFeatures.map((feature, index) => (
                          <li key={index} className="flex items-center text-gray-300">
                            <span className="w-2 h-2 bg-orange-400 rounded-full mr-3"></span>
                            {feature}
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>

                  <BuilderPerformanceMonitor />
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="text-center mt-12">
          <p className="text-gray-400">
            Built with ❤️ using Supabase, Builder.io, React, and TypeScript
          </p>
        </div>
      </div>
    </div>
  );
}
