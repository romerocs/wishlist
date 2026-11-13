import { createClient } from '@supabase/supabase-js';

const url = process.env.NEXT_PUBLIC_DATABASE_URL as string;
const key = process.env.NEXT_PUBLIC_SUPABASE_KEY as string;

// Persist the session only in the browser. Server code (RSC, route handlers)
// must not share a session across requests.
const supabase = createClient(url, key, {
  auth: { persistSession: typeof window !== 'undefined' },
});

export default supabase;
