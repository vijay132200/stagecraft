import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Download, Smartphone, Tablet, Monitor, Wifi, WifiOff, Star, Users, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AuthHeader } from '@/components/AuthHeader';
import { toast } from '@/hooks/use-toast';

export default function MobileApp() {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isInstallable, setIsInstallable] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    // Check if app is already installed
    if (window.matchMedia('(display-mode: standalone)').matches) {
      setIsInstalled(true);
    }

    // Listen for install prompt
    const handleBeforeInstallPrompt = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setIsInstallable(true);
    };

    // Listen for app installed
    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
      setIsInstallable(false);
      toast({
        title: "App Installed!",
        description: "STAGECRAFT has been installed on your device.",
      });
    };

    // Listen for online/offline status
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) {
      toast({
        title: "Installation Not Available",
        description: "Your browser doesn't support app installation or the app is already installed.",
        variant: "destructive",
      });
      return;
    }

    const result = await deferredPrompt.prompt();
    console.log('Install prompt result:', result);
    
    setDeferredPrompt(null);
    setIsInstallable(false);
  };

  const generateAPKDownload = () => {
    // This creates a simulated APK download link
    // In a real scenario, you would have an actual APK file hosted
    const apkData = `
STAGECRAFT Mobile App
Version: 1.0.0
Package: com.stagecraft.app
Size: 25.4 MB
Build: ${new Date().toISOString()}

This is a Progressive Web App (PWA) that provides:
- Offline functionality
- Push notifications
- App-like experience
- Fast loading
- Responsive design

To install:
1. Open this website in Chrome/Edge
2. Click "Install App" when prompted
3. Or use the install button below

Note: This is a PWA-based mobile app that runs in your browser
with enhanced mobile features and offline capabilities.
    `;

    const blob = new Blob([apkData], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'STAGECRAFT-App-Info.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    toast({
      title: "Download Started",
      description: "App installation info downloaded. This app works best when installed as a PWA.",
    });
  };

  return (
    <div className="min-h-screen bg-black text-white">
      <AuthHeader currentPage="mobile" />

      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <div className="mb-6">
            <Badge className="mb-4 bg-blue-600 text-white">
              <Smartphone className="w-4 h-4 mr-2" />
              Mobile App Available
            </Badge>
            <h1 className="text-4xl md:text-5xl font-bold mb-6 text-white">
              STAGECRAFT Mobile App
            </h1>
            <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto">
              Take STAGECRAFT with you anywhere. Find experts, manage bookings, and grow your network on the go.
            </p>
          </div>

          {/* Installation Status */}
          <div className="flex items-center justify-center space-x-4 mb-8">
            <div className={`flex items-center space-x-2 ${isOnline ? 'text-green-400' : 'text-red-400'}`}>
              {isOnline ? <Wifi className="w-5 h-5" /> : <WifiOff className="w-5 h-5" />}
              <span className="text-sm">{isOnline ? 'Online' : 'Offline'}</span>
            </div>
            {isInstalled && (
              <div className="flex items-center space-x-2 text-blue-400">
                <CheckCircle className="w-5 h-5" />
                <span className="text-sm">App Installed</span>
              </div>
            )}
          </div>

          {/* Install Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            {isInstallable && !isInstalled && (
              <Button onClick={handleInstallClick} size="lg" className="bg-blue-600 hover:bg-blue-700">
                <Download className="w-5 h-5 mr-2" />
                Install Mobile App
              </Button>
            )}
            
            <Button onClick={generateAPKDownload} variant="outline" size="lg" className="border-gray-600 text-white hover:bg-gray-800">
              <Download className="w-5 h-5 mr-2" />
              Download App Info
            </Button>

            {isInstalled && (
              <Button asChild size="lg" className="bg-green-600 hover:bg-green-700">
                <Link to="/">
                  <CheckCircle className="w-5 h-5 mr-2" />
                  Open App
                </Link>
              </Button>
            )}
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          <Card className="bg-gray-900 border-gray-700">
            <CardHeader>
              <CardTitle className="flex items-center text-white">
                <Smartphone className="w-5 h-5 mr-2" />
                Mobile Optimized
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-300">Fully responsive design optimized for mobile devices with touch-friendly interface.</p>
            </CardContent>
          </Card>

          <Card className="bg-gray-900 border-gray-700">
            <CardHeader>
              <CardTitle className="flex items-center text-white">
                <WifiOff className="w-5 h-5 mr-2" />
                Offline Support
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-300">Access your bookings and expert profiles even when you're offline.</p>
            </CardContent>
          </Card>

          <Card className="bg-gray-900 border-gray-700">
            <CardHeader>
              <CardTitle className="flex items-center text-white">
                <Users className="w-5 h-5 mr-2" />
                Expert Network
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-300">Connect with thousands of verified experts across various fields.</p>
            </CardContent>
          </Card>
        </div>

        {/* App Screenshots */}
        <div className="mb-12">
          <h2 className="text-3xl font-bold text-center mb-8 text-white">App Experience</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="bg-gray-900 border-gray-700">
              <CardContent className="p-6">
                <div className="aspect-[9/16] bg-gradient-to-b from-blue-600 to-purple-600 rounded-lg mb-4 flex items-center justify-center">
                  <Monitor className="w-16 h-16 text-white" />
                </div>
                <h3 className="font-semibold text-white mb-2">Dashboard</h3>
                <p className="text-sm text-gray-300">Manage your bookings and view analytics</p>
              </CardContent>
            </Card>

            <Card className="bg-gray-900 border-gray-700">
              <CardContent className="p-6">
                <div className="aspect-[9/16] bg-gradient-to-b from-green-600 to-blue-600 rounded-lg mb-4 flex items-center justify-center">
                  <Users className="w-16 h-16 text-white" />
                </div>
                <h3 className="font-semibold text-white mb-2">Expert Directory</h3>
                <p className="text-sm text-gray-300">Browse and search for experts</p>
              </CardContent>
            </Card>

            <Card className="bg-gray-900 border-gray-700">
              <CardContent className="p-6">
                <div className="aspect-[9/16] bg-gradient-to-b from-purple-600 to-pink-600 rounded-lg mb-4 flex items-center justify-center">
                  <Star className="w-16 h-16 text-white" />
                </div>
                <h3 className="font-semibold text-white mb-2">Reviews</h3>
                <p className="text-sm text-gray-300">Rate and review your experiences</p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Technical Details */}
        <Card className="bg-gray-900 border-gray-700 mb-8">
          <CardHeader>
            <CardTitle className="text-white">Technical Specifications</CardTitle>
            <CardDescription className="text-gray-300">
              Built with modern web technologies for the best mobile experience
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <h4 className="font-semibold text-white mb-2">App Type</h4>
                <p className="text-gray-300">Progressive Web App (PWA)</p>
              </div>
              <div>
                <h4 className="font-semibold text-white mb-2">Compatibility</h4>
                <p className="text-gray-300">iOS Safari, Android Chrome, Desktop</p>
              </div>
              <div>
                <h4 className="font-semibold text-white mb-2">Features</h4>
                <p className="text-gray-300">Offline support, Push notifications, App shortcuts</p>
              </div>
              <div>
                <h4 className="font-semibold text-white mb-2">Installation</h4>
                <p className="text-gray-300">No app store required - install directly from browser</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Installation Instructions */}
        <Card className="bg-gray-900 border-gray-700">
          <CardHeader>
            <CardTitle className="text-white">How to Install</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 rounded-full bg-blue-600 text-white text-sm flex items-center justify-center font-semibold">1</div>
                <div>
                  <h4 className="font-semibold text-white">Open in Browser</h4>
                  <p className="text-gray-300">Visit stagecraft.com in Chrome, Safari, or Edge</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 rounded-full bg-blue-600 text-white text-sm flex items-center justify-center font-semibold">2</div>
                <div>
                  <h4 className="font-semibold text-white">Install Prompt</h4>
                  <p className="text-gray-300">Click "Install" when prompted or use the install button above</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 rounded-full bg-blue-600 text-white text-sm flex items-center justify-center font-semibold">3</div>
                <div>
                  <h4 className="font-semibold text-white">Enjoy</h4>
                  <p className="text-gray-300">The app will be added to your home screen like a native app</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
