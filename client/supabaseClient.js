import { createClient } from "@supabase/supabase-js";

// Try to get from environment variables first, then fallback to hardcoded values
const supabaseUrl =
  import.meta.env.VITE_SUPABASE_URL ||
  "https://zvomckxwlahlixtnsdux.supabase.co";
const supabaseAnonKey =
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inp2b21ja3h3bGFobGl4dG5zZHV4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQyMjEyNzcsImV4cCI6MjA2OTc5NzI3N30.xvRy4F_08iNavcn2yndaT1wGi0eiw3nSRVVxHOuhvUI";

console.log("🔍 Supabase configuration:");
console.log("URL:", supabaseUrl);
console.log("Key:", supabaseAnonKey ? "[PRESENT]" : "[MISSING]");

if (!supabaseUrl || !supabaseAnonKey) {
  console.error("❌ Missing Supabase configuration");
  throw new Error("Missing Supabase configuration");
}

console.log("✅ Supabase client created successfully");
export const supabase = createClient(supabaseUrl, supabaseAnonKey);
