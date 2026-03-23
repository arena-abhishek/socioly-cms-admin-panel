// lib/pageData.ts
// Data fetching layer — always returns data (DB first, fallback second).

import { supabase, isSupabaseConfigured } from './supabase';
import type { PageRow, FallbackRegistry } from '../types/pageAdmin';

// ─────────────────────────────────────────────────────────────────────────────
// Fallback registry
// Import all your frontend fallback data here and register it by page slug.
// The admin will display fallback data when no DB row exists yet.
// ─────────────────────────────────────────────────────────────────────────────
import {
  FALLBACK_HERO,
  FALLBACK_ABOUT,
  workProcessData,
  clientsData,
} from './homepage';

// Inline fallbacks for sections that live in homepage.ts as const
const FALLBACK_WHY_CHOOSE_US = {
  subtitle: 'Why Choose Us',
  title: 'We Position Ourselves as an Experience Integrator',
  video_url: 'https://youtu.be/GGf1JjSAKP4',
  image_url: '/images/why-choose-us.png',
  points: [
    {
      title: 'Cutting-Edge Technology',
      description:
        'Our solutions are powered by advanced LLM models, Generative AI, and NLP engines, ensuring conversations are context-aware and natural.',
      icon: 'technology',
    },
    {
      title: 'Industry-Focused Approach',
      description:
        'We provide consulting-led solutions tailored to sectors like BFSI, Healthcare, Retail, and Telecom.',
      icon: 'industry',
    },
    {
      title: 'Proven Scale & Global Presence',
      description:
        'Serving 150+ enterprise customers across USA, Singapore, and India, managing over 100,000 agent licenses globally.',
      icon: 'global',
    },
  ],
};

const FALLBACK_FAQ = [
  {
    question: 'What is CXaaS?',
    answer:
      'CXaaS stands for Customer Experience as a Service. It combines technology with strategic consulting to manage the entire customer journey.',
  },
  {
    question: 'How does your AI handle complex customer queries?',
    answer:
      'We use Generative AI and advanced NLP engines that go beyond predefined scripts, allowing dynamic, context-aware responses.',
  },
  {
    question: 'Can your solutions integrate with our existing CRM?',
    answer:
      'Yes. We specialize in ecosystem integration, creating bridges that allow our tools to communicate seamlessly with your existing software.',
  },
];

/**
 * FALLBACK_REGISTRY
 * Key = page slug (must match what's stored in the `pages` table).
 * Value = the complete default content object for that page.
 *
 * Structure note: content is stored as ONE JSON blob per page row.
 * The top-level keys within `content` are the section names.
 */
export const FALLBACK_REGISTRY: FallbackRegistry = {
  home: {
    hero: FALLBACK_HERO,
    about: FALLBACK_ABOUT,
    why_choose_us: FALLBACK_WHY_CHOOSE_US,
    work_process: workProcessData,
    clients: clientsData,
    faq: FALLBACK_FAQ,
  },
  // Add more pages here as the site grows:
  // about: { ... },
  // contact: { ... },
};

// ─────────────────────────────────────────────────────────────────────────────
// Mock data (used when Supabase is not configured)
// ─────────────────────────────────────────────────────────────────────────────
export const MOCK_PAGES: PageRow[] = [
  {
    id: '1',
    title: 'Home',
    slug: 'home',
    meta_title: 'Home | Exato AI',
    meta_description: 'Next-Gen Customer Experience powered by AI',
    status: 'published',
    content: FALLBACK_REGISTRY['home'] as Record<string, unknown>,
    updated_at: new Date().toISOString(),
  },
  {
    id: '2',
    title: 'About Us',
    slug: 'about',
    meta_title: 'About Us | Exato AI',
    meta_description: 'Learn about our mission and vision.',
    status: 'published',
    content: {},
    updated_at: new Date().toISOString(),
  },
  {
    id: '3',
    title: 'Contact',
    slug: 'contact',
    meta_title: 'Contact | Exato AI',
    meta_description: 'Get in touch with our team.',
    status: 'draft',
    content: {},
    updated_at: new Date().toISOString(),
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// Public API
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Fetch all pages (list view — no content blob).
 */
export async function fetchPages(): Promise<PageRow[]> {
  if (!isSupabaseConfigured) return MOCK_PAGES;

  const { data, error } = await supabase
    .from('pages')
    .select('id, title, slug, meta_title, meta_description, status, updated_at')
    .order('updated_at', { ascending: false });

  if (error) {
    console.error('[pageData] fetchPages error:', error);
    return MOCK_PAGES;
  }

  return (data as PageRow[]) ?? MOCK_PAGES;
}

/**
 * Fetch a single page by ID.
 * If content is empty/null, merges in the fallback for that slug.
 */
export async function fetchPageById(id: string): Promise<PageRow | null> {
  if (!isSupabaseConfigured) {
    const mock = MOCK_PAGES.find((p) => p.id === id) ?? null;
    return mock ? withFallbackContent(mock) : null;
  }

  const { data, error } = await supabase
    .from('pages')
    .select('*')
    .eq('id', id)
    .single();

  if (error) {
    console.error('[pageData] fetchPageById error:', error);
    // Return mock so the editor still opens
    const mock = MOCK_PAGES.find((p) => p.id === id) ?? null;
    return mock ? withFallbackContent(mock) : null;
  }

  return withFallbackContent(data as PageRow);
}

/**
 * Upsert (save) a page. Handles both update (id exists) and insert (new page).
 */
export async function savePage(
  page: Partial<PageRow> & { id?: string }
): Promise<{ success: boolean; error?: string }> {
  if (!isSupabaseConfigured) {
    return { success: true }; // Optimistic in demo mode
  }

  const payload = { ...page, updated_at: new Date().toISOString() };

  const { error } = page.id
    ? await supabase.from('pages').update(payload).eq('id', page.id)
    : await supabase.from('pages').insert([payload]);

  if (error) {
    console.error('[pageData] savePage error:', error);
    return { success: false, error: error.message };
  }

  return { success: true };
}

/**
 * Hard-delete a page by ID.
 * Only called after the undo window expires.
 */
export async function deletePage(id: string): Promise<{ success: boolean; error?: string }> {
  if (!isSupabaseConfigured) {
    return { success: true };
  }

  const { error } = await supabase.from('pages').delete().eq('id', id);

  if (error) {
    console.error('[pageData] deletePage error:', error);
    return { success: false, error: error.message };
  }

  return { success: true };
}

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

/**
 * If content is empty or missing, populate it from the fallback registry.
 */
function withFallbackContent(page: PageRow): PageRow {
  const hasContent =
    page.content && Object.keys(page.content).length > 0;

  if (!hasContent) {
    const fallback = FALLBACK_REGISTRY[page.slug];
    if (fallback) {
      return { ...page, content: fallback };
    }
  }

  return page;
}