import { createClient } from "@supabase/supabase-js";

const supabaseUrl =
  import.meta.env.VITE_SUPABASE_URL ||
  "https://ujoeqfyhvamntzbrsgqf.supabase.co";
const supabaseAnonKey =
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVqb2VxZnlodmFtbnR6YnJzZ3FmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQ1OTQ1ODIsImV4cCI6MjA3MDE3MDU4Mn0.bSs-7Bf-BJRW96YvR3rAeRbrtfFx5rnxGx8tYXpa1hE";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
