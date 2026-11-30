import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://efrrmrsryweicpbqkbnh.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_p11gSmVdXCNDnbYgL898Ig_Xu0u5y2N';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
