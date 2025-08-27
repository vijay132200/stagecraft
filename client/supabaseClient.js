import { createClient } from '@supabase/supabase-js';

// 🔥 CACHE BUSTER: 2024-08-27 09:15:00 - FINAL FIX
// Direct Supabase configuration - no environment variables needed
const SUPABASE_URL = 'https://zvomckxwlahlixtnsdux.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inp2b21ja3h3bGFobGl4dG5zZHV4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQyMjEyNzcsImV4cCI6MjA2OTc5NzI3N30.xvRy4F_08iNavcn2yndaT1wGi0eiw3nSRVVxHOuhvUI';

console.log('🚀 SUPABASE CLIENT - CACHE BUSTED VERSION 2024');
console.log('URL:', SUPABASE_URL);
console.log('Key present:', !!SUPABASE_ANON_KEY);

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

console.log('✅ Supabase client ready!');
