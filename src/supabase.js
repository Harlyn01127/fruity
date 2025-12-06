import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://bndedtpuanfpdkmrgnty.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJuZGVkdHB1YW5mcGRrbXJnbnR5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQ5Njg1ODksImV4cCI6MjA4MDU0NDU4OX0.83vHXBFUCQMgWZ01KDJuJLUlfDm0eY2jp8Pvj-srt6g';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
