// types/pageAdmin.ts

export interface PageSeoFields {
  slug: string;
  meta_title: string;
  meta_description: string;
}

export interface PageRow {
  id: string;
  title: string;
  slug: string;
  meta_title: string;
  meta_description: string;
  status: 'draft' | 'published';
  content: Record<string, unknown>;
  updated_at: string;
}

/**
 * A page pending deletion — held in memory during the undo window.
 */
export interface PendingDelete {
  page: PageRow;
  timerId: ReturnType<typeof setTimeout>;
  expiresAt: number;
}

/**
 * Maps a page title/key to its frontend fallback data.
 * Extend this as you add more pages.
 */
export type FallbackRegistry = Record<string, Record<string, unknown>>;