import { createClient } from '@supabase/supabase-js';

// ✅ FIXED: Hardcoded Supabase configuration to ensure it works
const supabaseUrl = 'https://zvomckxwlahlixtnsdux.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inp2b21ja3h3bGFobGl4dG5zZHV4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQyMjEyNzcsImV4cCI6MjA2OTc5NzI3N30.xvRy4F_08iNavcn2yndaT1wGi0eiw3nSRVVxHOuhvUI';

console.log('🚀 CLIENT: Creating Supabase client with URL:', supabaseUrl);

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

console.log('🎉 CLIENT: Supabase client created successfully - Updated 2024!');
