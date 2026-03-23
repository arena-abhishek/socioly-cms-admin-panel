import { createClient, SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = !!(supabaseUrl && supabaseAnonKey);

// Only initialize if we have the required credentials
// Use a proxy to avoid crashing the app if credentials are missing
export const supabase: SupabaseClient = isSupabaseConfigured
  ? createClient(supabaseUrl!, supabaseAnonKey!)
  : new Proxy({} as SupabaseClient, {
      get: (target, prop) => {
        if (prop === 'from' || prop === 'storage' || prop === 'auth') {
          return () => ({
            select: () => ({ 
              order: () => ({ 
                single: () => Promise.resolve({ data: null, error: { message: 'Supabase not configured' } }),
                data: [], 
                error: { message: 'Supabase not configured' } 
              }),
              single: () => Promise.resolve({ data: null, error: { message: 'Supabase not configured' } }),
              data: [],
              error: { message: 'Supabase not configured' }
            }),
            insert: () => Promise.resolve({ data: null, error: { message: 'Supabase not configured' } }),
            update: () => ({ eq: () => Promise.resolve({ data: null, error: { message: 'Supabase not configured' } }) }),
            delete: () => ({ eq: () => Promise.resolve({ data: null, error: { message: 'Supabase not configured' } }) }),
            upsert: () => Promise.resolve({ data: null, error: { message: 'Supabase not configured' } }),
            list: () => Promise.resolve({ data: [], error: { message: 'Supabase not configured' } }),
            upload: () => Promise.resolve({ data: null, error: { message: 'Supabase not configured' } }),
            remove: () => Promise.resolve({ data: null, error: { message: 'Supabase not configured' } }),
            getPublicUrl: () => ({ data: { publicUrl: '' } }),
          });
        }
        return undefined;
      }
    });

export type TableName = 
  | 'pages' 
  | 'services' 
  | 'blogs' 
  | 'testimonials' 
  | 'header_links' 
  | 'footer_links' 
  | 'theme_settings' 
  | 'contact_submissions';
