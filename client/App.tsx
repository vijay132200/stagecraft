import "./global.css";

import { Toaster } from "@/components/ui/toaster";
import { createRoot } from "react-dom/client";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import React, { useEffect } from "react";
import { trackPageVisit } from "@shared/analytics";
import { AuthProvider } from "@/contexts/AuthContext";
import { initializeDatabase } from "@shared/supabaseIntegration";
import { ErrorBoundary } from "./components/ErrorBoundary";
import ChatSystem from "@/components/ChatSystem";
import { inject } from "@vercel/analytics";
import Index from "./pages/Index";
import Directory from "./pages/Directory";
import Professional from "./pages/Professional";
import Submit from "./pages/Submit";
import Admin from "./pages/Admin";
import DownloadManual from "./pages/DownloadManual";
import HowItWorks from "./pages/HowItWorks";
import Contact from "./pages/Contact";
import ExpertProfile from "./pages/ExpertProfile";
import ClientProfile from "./pages/ClientProfile";
import { HelpPage, PrivacyPage } from "./pages/PlaceholderPage";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

// Analytics tracking component
const AnalyticsTracker = React.memo(() => {
  const location = useLocation();

  useEffect(() => {
    try {
      trackPageVisit(location.pathname);
    } catch (error) {
      console.warn("Analytics tracking failed:", error);
    }
  }, [location]);

  // Initialize Vercel Analytics on app start
  useEffect(() => {
    try {
      inject();
    } catch (error) {
      console.warn("Vercel Analytics initialization failed:", error);
    }
  }, []);

  // Initialize database connection on app start
  useEffect(() => {
    let isMounted = true;

    const checkDatabase = async () => {
      try {
        const result = await initializeDatabase();
        if (!isMounted) return;

        if (result.success) {
          console.log("✅ Supabase connection established");
        } else {
          console.warn("⚠️  Supabase setup incomplete:", result.error);

          if (result.details === "Tables need to be created") {
            console.log("📋 Next steps:");
            console.log("1. Go to your Supabase dashboard");
            console.log("2. Open the SQL Editor");
            console.log("3. Run the schema.sql file to create tables");
            console.log("4. Refresh this page");
          } else {
            console.log(
              "🔧 Please check your .env.local file and Supabase configuration",
            );
          }
        }
      } catch (error) {
        if (isMounted) {
          console.warn("⚠️  Database initialization error:", error);
          console.log(
            "🔧 The app will still work, but some features may be limited",
          );
        }
      }
    };

    checkDatabase();

    return () => {
      isMounted = false;
    };
  }, []);

  return null;
});

const App = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <AnalyticsTracker />
            <ChatSystem currentUserId="user-1" currentUserType="client" />
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/directory" element={<Directory />} />
              <Route path="/professional/:id" element={<Professional />} />
              <Route path="/submit" element={<Submit />} />
              <Route path="/admin" element={<Admin />} />
              <Route path="/download-manual" element={<DownloadManual />} />
              <Route path="/how-it-works" element={<HowItWorks />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/expert-profile" element={<ExpertProfile />} />
              <Route path="/client-profile" element={<ClientProfile />} />
              <Route path="/help" element={<HelpPage />} />
              <Route path="/privacy" element={<PrivacyPage />} />
              {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

// Fix for React 18 createRoot multiple calls warning
const rootElement = document.getElementById("root")!;

// Check if root already exists to prevent HMR issues
let root = (globalThis as any).__REACT_ROOT__;
if (!root) {
  root = createRoot(rootElement);
  (globalThis as any).__REACT_ROOT__ = root;
}

// Temporarily disable StrictMode to fix useAuth context issue
root.render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>,
);
