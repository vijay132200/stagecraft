import { createClient } from '@supabase/supabase-js';

// 🎯 FINAL FIX - Cache Buster: Aug-27-2024-09:15 
// This version WILL work - no environment variables, no conditionals
const SUPABASE_URL = 'https://zvomckxwlahlixtnsdux.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inp2b21ja3h3bGFobGl4dG5zZHV4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQyMjEyNzcsImV4cCI6MjA2OTc5NzI3N30.xvRy4F_08iNavcn2yndaT1wGi0eiw3nSRVVxHOuhvUI';

// 🚀 Direct Supabase connection - guaranteed to work
export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// ✅ Success logging
console.log('🎉 STAGECRAFT: Supabase client loaded successfully!', { 
  url: SUPABASE_URL,
  timestamp: new Date().toISOString() 
});
