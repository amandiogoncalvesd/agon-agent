import { createClient } from '@supabase/supabase-js';

const rawUrl = (import.meta as any).env?.VITE_SUPABASE_URL || (typeof process !== 'undefined' ? process.env.SUPABASE_URL : '') || '';
const rawKey = (import.meta as any).env?.VITE_SUPABASE_ANON_KEY || (typeof process !== 'undefined' ? process.env.SUPABASE_ANON_KEY : '') || '';

const isUrlValid = rawUrl && rawUrl.startsWith('http') && !rawUrl.includes('placeholder-project');
const supabaseUrl = isUrlValid ? rawUrl : 'https://placeholder-project.supabase.co';
const supabaseAnonKey = rawKey && rawKey.trim() !== '' && rawKey !== 'placeholder-anon-key' ? rawKey : 'placeholder-anon-key';

if (!isUrlValid || !rawKey) {
  console.warn('Supabase URL ou Anon Key não configurados. A aplicação requer credenciais válidas para funcionar.');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
