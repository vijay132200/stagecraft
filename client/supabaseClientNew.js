import { createClient } from "@supabase/supabase-js";

// 🔥 NUCLEAR CACHE BUSTING - New file name to force browser reload
// Direct hardcoded credentials - NO environment variables - NO conditionals
const URL = "https://zvomckxwlahlixtnsdux.supabase.co";
const KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inp2b21ja3h3bGFobGl4dG5zZHV4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQyMjEyNzcsImV4cCI6MjA2OTc5NzI3N30.xvRy4F_08iNavcn2yndaT1wGi0eiw3nSRVVxHOuhvUI";

// Create client immediately - no checks, no conditions
export const supabase = createClient(URL, KEY);

console.log("🚀 NEW SUPABASE CLIENT LOADED:", new Date().toISOString());
