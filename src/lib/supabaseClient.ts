import { createClient } from '@supabase/supabase-js';

const DEFAULT_SUPABASE_URL = 'https://ilngvlycgxvhotmynpbf.supabase.co';
const DEFAULT_SUPABASE_ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imlsbmd2bHljZ3h2aG90bXlucGJmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTA0MjczNzgsImV4cCI6MjA2NjAwMzM3OH0.TVw0aww9g0cr8FzgsdY_26r28lqSO2QaSY_-gCNNDYQ';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || DEFAULT_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || DEFAULT_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export const createEphemeralAuthClient = () =>
  createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
