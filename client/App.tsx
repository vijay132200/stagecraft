import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import React, { useEffect, useState } from "react";
import { trackPageVisit } from "@shared/analytics";
import { AuthProvider } from "@/contexts/AuthContext";
import { initializeDatabase } from "@shared/supabaseIntegration";
import ChatSystem from "@/components/ChatSystem";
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

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (failureCount, error: any) => {
        // Don't retry on authentication errors
        if (error?.status === 401 || error?.status === 403) {
          return false;
        }
        // Retry up to 2 times for other errors
        return failureCount < 2;
      },
      staleTime: 5 * 60 * 1000, // 5 minutes
      refetchOnWindowFocus: false,
    },
  },
});

// Analytics tracking component
const AnalyticsTracker = React.memo(() => {
  const location = useLocation();
  const [dbInitialized, setDbInitialized] = useState(false);

  useEffect(() => {
    try {
      trackPageVisit(location.pathname);
    } catch (error) {
      console.warn("Analytics tracking failed:", error);
    }
  }, [location]);

  // Initialize database connection on app start
  useEffect(() => {
    let isMounted = true;
    let timeoutId: NodeJS.Timeout;

    const checkDatabase = async () => {
      try {
        const result = await initializeDatabase();
        if (!isMounted) return;

        if (result.success) {
          console.log("✅ Supabase connection established");
          setDbInitialized(true);
        } else {
          console.warn("⚠️  Supabase setup incomplete:", result.error);

          if (result.details === "Tables need to be created") {
            console.log("📋 Next steps:");
            console.log("1. Go to your Supabase dashboard");
            console.log("2. Open the SQL Editor");
            console.log("3. Run the SUPABASE_MANUAL_SETUP.sql file");
            console.log("4. Refresh this page");
          } else {
            console.log(
              "🔧 Please check your .env.local file and Supabase configuration",
            );
          }
          setDbInitialized(false);
        }
      } catch (error) {
        if (isMounted) {
          console.warn("⚠️  Database initialization error:", error);
          console.log(
            "🔧 The app will still work, but some features may be limited",
          );
          setDbInitialized(false);

          // Retry after 30 seconds on error
          timeoutId = setTimeout(() => {
            if (isMounted) {
              checkDatabase();
            }
          }, 30000);
        }
      }
    };

    checkDatabase();

    return () => {
      isMounted = false;
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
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

export default App;
