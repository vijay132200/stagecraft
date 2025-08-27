import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Debug environment variables
console.log('🔍 Checking Supabase configuration...');
console.log('VITE_SUPABASE_URL:', supabaseUrl);
console.log('VITE_SUPABASE_ANON_KEY:', supabaseAnonKey ? '[KEY PRESENT]' : '[KEY MISSING]');
console.log('All env vars:', import.meta.env);

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('❌ Missing Supabase environment variables. Please check your .env.local file.');
  console.error('URL missing:', !supabaseUrl);
  console.error('Key missing:', !supabaseAnonKey);
  throw new Error('Missing Supabase configuration');
}

console.log('✅ Supabase configuration loaded successfully');
export const supabase = createClient(supabaseUrl, supabaseAnonKey);
