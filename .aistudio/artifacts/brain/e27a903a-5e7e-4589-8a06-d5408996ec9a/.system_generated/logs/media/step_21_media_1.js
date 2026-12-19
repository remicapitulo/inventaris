import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://ilngvlycgxvhotmynpbf.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imlsbmd2bHljZ3h2aG90bXlucGJmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTA0MjczNzgsImV4cCI6MjA2NjAwMzM3OH0.TVw0aww9g0cr8FzgsdY_26r28lqSO2QaSY_-gCNNDYQ';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);