import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';
import { AuthProvider } from './contexts/AuthContext';
import { BuilderDataProvider } from './components/builder/BuilderDataProvider';
import { ErrorBoundary } from './components/ErrorBoundary';

// Pages
import Index from './pages/Index';
import Directory from './pages/Directory';
import ExpertProfile from './pages/ExpertProfile';
import ClientProfile from './pages/ClientProfile';
import Contact from './pages/Contact';
import HowItWorks from './pages/HowItWorks';
import DownloadManual from './pages/DownloadManual';
import Admin from './pages/Admin';
import BuilderExample from './pages/BuilderExample';
import IntegrationDemo from './pages/IntegrationDemo';
import TestAuth from './pages/TestAuth';
import Profile from './pages/Profile';
import Experts from './pages/Experts';
import ExpertDetail from './pages/ExpertDetail';
import MyBookings from './pages/MyBookings';
import Messages from './pages/Messages';
import AdminDashboard from './pages/AdminDashboard';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 3,
      retryDelay: attemptIndex => Math.min(1000 * 2 ** attemptIndex, 30000),
      staleTime: 5 * 60 * 1000, // 5 minutes
    },
  },
});

export default function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <BuilderDataProvider>
            <Router>
              <div className="min-h-screen bg-background text-foreground">
                <Routes>
                  <Route path="/" element={<Index />} />
                  <Route path="/directory" element={<Directory />} />
                  <Route path="/expert/:id" element={<ExpertProfile />} />
                  <Route path="/profile" element={<ClientProfile />} />
                  <Route path="/contact" element={<Contact />} />
                  <Route path="/how-it-works" element={<HowItWorks />} />
                  <Route path="/download-manual" element={<DownloadManual />} />
                  <Route path="/admin" element={<Admin />} />
                  <Route path="/builder-example" element={<BuilderExample />} />
                  <Route path="/integration-demo" element={<IntegrationDemo />} />
                  <Route path="/test-auth" element={<TestAuth />} />
                  <Route path="/profile" element={<Profile />} />
                  <Route path="/experts" element={<Experts />} />
                  <Route path="/expert/:id" element={<ExpertDetail />} />
                  <Route path="/my-bookings" element={<MyBookings />} />
                  <Route path="/messages" element={<Messages />} />
                  <Route path="/admin" element={<AdminDashboard />} />
                </Routes>
                <Toaster position="top-right" />
              </div>
            </Router>
          </BuilderDataProvider>
        </AuthProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}
