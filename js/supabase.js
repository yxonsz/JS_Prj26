import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm';

const supabaseUrl = 'https://csytzmnxlwnopmuivpig.supabase.co/rest/v1/';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNzeXR6bW54bHdub3BtdWl2cGlnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODkwNjg5NjIsImV4cCI6MjEwNDY0NDk2Mn0.PGo2v5dsB3p66FFvnxEl6pzYcY86EsDbZrkszs0Emk4';

export const supabase = createClient(
    supabaseUrl,
    supabaseKey
);