// pages/PageEdit.tsx
// Page editor orchestrator.
//
// Architecture:
//   - Loads one `pages` row (content is a flat JSON blob with section keys)
//   - Merges in fallback data when DB content is empty (handled in lib/pageData)
//   - Renders a tab per top-level content section (hero, about, faq…)
//   - Each tab body is driven by JsonFormEngine (zero hardcoding)
//   - SEO fields always visible in the sidebar
//   - Save upserts the full row

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save, AlertCircle, CheckCircle2, Loader2, RefreshCw } from 'lucide-react';
import { fetchPageById, savePage } from '../../lib/pageData';
import { FALLBACK_REGISTRY } from '../../lib/pageData';
import JsonFormEngine from '../../components/form-engine/JsonFormEngine';
import SeoPanel from '../../components/SeoPanel';
import { Button, Card } from '../../components/UI';
import type { PageRow } from '../../types/pageAdmin';

type SaveState = 'idle' | 'saving' | 'saved' | 'error';

// ── Helpers ─────────────────────────────────────────────────────────────────

/** Nice display name for a section key. */
function sectionLabel(key: string): string {
  return key
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

/** Return a color + background for each section tab. */
const TAB_PALETTE = [
  { bg: '#f0f4ff', text: '#4f46e5' },
  { bg: '#f0fdf4', text: '#16a34a' },
  { bg: '#fff7ed', text: '#ea580c' },
  { bg: '#fdf4ff', text: '#9333ea' },
  { bg: '#f0f9ff', text: '#0284c7' },
  { bg: '#fefce8', text: '#ca8a04' },
];

// ── Component ────────────────────────────────────────────────────────────────

export default function PageEdit() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [page, setPage] = useState<PageRow | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saveState, setSaveState] = useState<SaveState>('idle');
  const [saveError, setSaveError] = useState<string | null>(null);
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const [isDirty, setIsDirty] = useState(false);

  // Auto-clear "saved" feedback after 3 s
  const savedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ── Load ─────────────────────────────────────────────────────────────────

  const loadPage = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setLoadError(null);
    try {
      const data = await fetchPageById(id);
      if (!data) throw new Error('Page not found.');
      setPage(data);
      // Default to first content section
      const keys = Object.keys(data.content ?? {});
      if (keys.length > 0) setActiveSection(keys[0]);
    } catch (err: unknown) {
      setLoadError(err instanceof Error ? err.message : 'Failed to load page.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { loadPage(); }, [loadPage]);

  // Warn on unsaved changes
  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      if (isDirty) e.preventDefault();
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [isDirty]);

  // ── Update helpers ────────────────────────────────────────────────────────

  const updateSeo = (field: 'slug' | 'meta_title' | 'meta_description', value: string) => {
    if (!page) return;
    setPage({ ...page, [field]: value });
    setIsDirty(true);
  };

  const updateSection = (sectionKey: string, updated: Record<string, unknown>) => {
    if (!page) return;
    setPage({
      ...page,
      content: { ...page.content, [sectionKey]: updated },
    });
    setIsDirty(true);
  };

  // ── Reset section to fallback ─────────────────────────────────────────────

  const resetSectionToFallback = (sectionKey: string) => {
    if (!page) return;
    const fallback = FALLBACK_REGISTRY[page.slug];
    if (!fallback || !fallback[sectionKey]) return;
    if (!confirm(`Reset "${sectionLabel(sectionKey)}" to its default values? This cannot be undone.`)) return;
    setPage({
      ...page,
      content: { ...page.content, [sectionKey]: fallback[sectionKey] },
    });
    setIsDirty(true);
  };

  // ── Save ─────────────────────────────────────────────────────────────────

  const handleSave = async () => {
    if (!page) return;
    setSaveState('saving');
    setSaveError(null);

    const result = await savePage(page);

    if (result.success) {
      setSaveState('saved');
      setIsDirty(false);
      if (savedTimerRef.current) clearTimeout(savedTimerRef.current);
      savedTimerRef.current = setTimeout(() => setSaveState('idle'), 3000);
    } else {
      setSaveState('error');
      setSaveError(result.error ?? 'Unknown error. Please try again.');
    }
  };

  // ── Loading / error states ────────────────────────────────────────────────

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center gap-3 mb-8">
          <div className="h-9 w-9 bg-zinc-100 rounded-lg animate-pulse" />
          <div className="h-7 w-48 bg-zinc-100 rounded-lg animate-pulse" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <div className="h-12 bg-zinc-100 rounded-xl animate-pulse" />
            <div className="h-96 bg-zinc-100 rounded-xl animate-pulse" />
          </div>
          <div className="h-80 bg-zinc-100 rounded-xl animate-pulse" />
        </div>
      </div>
    );
  }

  if (loadError || !page) {
    return (
      <div className="max-w-6xl mx-auto">
        <Card className="p-12 text-center space-y-4">
          <AlertCircle size={36} className="mx-auto text-red-400" />
          <p className="text-zinc-700 font-medium">{loadError ?? 'Page not found.'}</p>
          <div className="flex justify-center gap-3">
            <Button variant="outline" onClick={() => navigate('/pages')}>
              <ArrowLeft size={14} className="mr-2" />
              Back to Pages
            </Button>
            <Button onClick={loadPage}>
              <RefreshCw size={14} className="mr-2" />
              Retry
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  const sectionKeys = Object.keys(page.content ?? {});
  const activeData = activeSection
    ? (page.content[activeSection] as Record<string, unknown> | unknown[])
    : null;

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <div className="max-w-6xl mx-auto space-y-6">

      {/* ── Top bar ── */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => {
              if (isDirty && !confirm('You have unsaved changes. Leave anyway?')) return;
              navigate('/pages');
            }}
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <p className="text-xs text-zinc-400 font-mono">/{page.slug}</p>
            <h2 className="text-xl font-bold text-zinc-900 leading-tight">{page.title}</h2>
          </div>
          {isDirty && (
            <span className="text-xs font-semibold text-amber-600 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
              Unsaved
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {saveState === 'error' && saveError && (
            <p className="text-xs text-red-500 max-w-[200px] truncate">{saveError}</p>
          )}
          <SaveButton state={saveState} onClick={handleSave} />
        </div>
      </div>

      {/* ── Main layout ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">

        {/* ── Content editor (left 2/3) ── */}
        <div className="lg:col-span-2 space-y-4">

          {/* Section tabs */}
          {sectionKeys.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {sectionKeys.map((key, i) => {
                const palette = TAB_PALETTE[i % TAB_PALETTE.length];
                const isActive = activeSection === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setActiveSection(key)}
                    style={{
                      background: isActive ? palette.bg : 'transparent',
                      color: isActive ? palette.text : '#71717a',
                      border: isActive ? `1.5px solid ${palette.text}22` : '1.5px solid #e4e4e7',
                    }}
                    className="px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all hover:border-zinc-300"
                  >
                    {sectionLabel(key)}
                  </button>
                );
              })}
            </div>
          )}

          {/* Active section form */}
          {activeSection && activeData !== null && (
            <Card className="p-6">
              {/* Section header */}
              <div className="flex items-center justify-between mb-5 pb-4 border-b border-zinc-100">
                <div>
                  <h3 className="font-bold text-zinc-900">{sectionLabel(activeSection)}</h3>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    {Array.isArray(activeData)
                      ? `${(activeData as unknown[]).length} item${(activeData as unknown[]).length !== 1 ? 's' : ''}`
                      : `${Object.keys(activeData as Record<string, unknown>).length} fields`}
                  </p>
                </div>
                {FALLBACK_REGISTRY[page.slug]?.[activeSection] && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => resetSectionToFallback(activeSection)}
                    className="text-zinc-400 hover:text-zinc-700 text-xs"
                  >
                    <RefreshCw size={12} className="mr-1.5" />
                    Reset to default
                  </Button>
                )}
              </div>

              {/* The recursive form engine */}
              {Array.isArray(activeData) ? (
                // Top-level arrays (e.g. faq, work_process, clients)
                <JsonFormEngine
                  data={{ [activeSection]: activeData }}
                  onChange={(updated) => updateSection(activeSection, updated[activeSection] as Record<string, unknown>)}
                />
              ) : (
                <JsonFormEngine
                  data={activeData as Record<string, unknown>}
                  onChange={(updated) => updateSection(activeSection, updated)}
                />
              )}
            </Card>
          )}

          {sectionKeys.length === 0 && (
            <Card className="p-12 text-center text-zinc-400 space-y-2">
              <p className="font-medium text-zinc-500">No content sections found.</p>
              <p className="text-sm">
                Add content to this page's JSON or ensure the fallback registry
                includes the <code className="font-mono text-xs bg-zinc-100 px-1 py-0.5 rounded">{page.slug}</code> key.
              </p>
            </Card>
          )}
        </div>

        {/* ── Sidebar (right 1/3) ── */}
        <div className="space-y-4">
          {/* SEO panel */}
          <SeoPanel
            slug={page.slug}
            metaTitle={page.meta_title ?? ''}
            metaDescription={page.meta_description ?? ''}
            onChange={updateSeo}
          />

          {/* Publish status card */}
          <Card className="p-5 space-y-3">
            <h3 className="text-sm font-semibold text-zinc-900">Publishing</h3>
            <select
              className="w-full px-3 py-2 bg-white border border-zinc-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-900"
              value={page.status}
              onChange={(e) =>
                setPage({ ...page, status: e.target.value as 'draft' | 'published' })
              }
            >
              <option value="draft">Draft</option>
              <option value="published">Published</option>
            </select>
            <p className="text-xs text-zinc-400">
              {page.status === 'published'
                ? 'This page is live and visible on your site.'
                : 'This page is not visible to visitors.'}
            </p>
          </Card>

          {/* Mobile save button */}
          <div className="lg:hidden">
            <SaveButton state={saveState} onClick={handleSave} fullWidth />
          </div>
        </div>
      </div>
    </div>
  );
}

// ── SaveButton ───────────────────────────────────────────────────────────────

function SaveButton({
  state,
  onClick,
  fullWidth,
}: {
  state: SaveState;
  onClick: () => void;
  fullWidth?: boolean;
}) {
  const icon =
    state === 'saving' ? (
      <Loader2 className="h-4 w-4 animate-spin" />
    ) : state === 'saved' ? (
      <CheckCircle2 className="h-4 w-4" />
    ) : state === 'error' ? (
      <AlertCircle className="h-4 w-4" />
    ) : (
      <Save className="h-4 w-4" />
    );

  const label =
    state === 'saving' ? 'Saving…' : state === 'saved' ? 'Saved!' : state === 'error' ? 'Retry Save' : 'Save Changes';

  const variant =
    state === 'saved' ? 'success' : state === 'error' ? 'destructive' : 'default';

  return (
    <Button
      onClick={onClick}
      disabled={state === 'saving'}
      variant={variant as never}
      className={fullWidth ? 'w-full' : ''}
    >
      <span className="mr-2">{icon}</span>
      {label}
    </Button>
  );
}