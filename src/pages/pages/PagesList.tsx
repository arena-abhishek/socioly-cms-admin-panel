// pages/PagesList.tsx
// Enhanced page list with:
//   - Soft-delete + 8-second undo window
//   - No create button (scope-limited as specified)
//   - Clean, editorial admin aesthetic

import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Edit2, Trash2, FileText, Globe, Clock } from 'lucide-react';
import { format } from 'date-fns';
import { fetchPages, deletePage } from '../../lib/pageData';
import { Button, Input, Card, Badge } from '../../components/UI';
import UndoToast from '../../components/UndoToast';
import type { PageRow, PendingDelete } from '../../types/pageAdmin';

const UNDO_DURATION_MS = 8000;

export default function PagesList() {
  const [pages, setPages] = useState<PageRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  // Only one pending delete at a time — if user deletes again, previous one fires immediately
  const [pendingDelete, setPendingDelete] = useState<PendingDelete | null>(null);
  const pendingDeleteRef = useRef<PendingDelete | null>(null);

  useEffect(() => {
    loadPages();
    // Cleanup any outstanding delete timer on unmount
    return () => {
      if (pendingDeleteRef.current) {
        clearTimeout(pendingDeleteRef.current.timerId);
        // Fire the delete for real on unmount
        deletePage(pendingDeleteRef.current.page.id);
      }
    };
  }, []);

  async function loadPages() {
    setLoading(true);
    const data = await fetchPages();
    setPages(data);
    setLoading(false);
  }

  // ── Filtered list ──────────────────────────────────────────────────────────

  const filteredPages = pages.filter(
    (p) =>
      p.title.toLowerCase().includes(search.toLowerCase()) ||
      p.slug.toLowerCase().includes(search.toLowerCase())
  );

  // ── Soft delete ────────────────────────────────────────────────────────────

  function handleDeleteClick(page: PageRow) {
    // If another delete is pending, commit it immediately
    if (pendingDeleteRef.current) {
      clearTimeout(pendingDeleteRef.current.timerId);
      deletePage(pendingDeleteRef.current.page.id);
    }

    // Remove from UI optimistically
    setPages((prev) => prev.filter((p) => p.id !== page.id));

    // Schedule the real DB delete
    const timerId = setTimeout(() => {
      deletePage(page.id);
      setPendingDelete(null);
      pendingDeleteRef.current = null;
    }, UNDO_DURATION_MS);

    const entry: PendingDelete = {
      page,
      timerId,
      expiresAt: Date.now() + UNDO_DURATION_MS,
    };

    setPendingDelete(entry);
    pendingDeleteRef.current = entry;
  }

  function handleUndo() {
    if (!pendingDeleteRef.current) return;
    clearTimeout(pendingDeleteRef.current.timerId);
    // Restore the page (insert back in correct position by updated_at)
    setPages((prev) => {
      const restored = pendingDeleteRef.current!.page;
      const next = [...prev, restored].sort(
        (a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
      );
      return next;
    });
    setPendingDelete(null);
    pendingDeleteRef.current = null;
  }

  function handleToastExpire() {
    // rAF-driven — real delete already fired via the setTimeout
    setPendingDelete(null);
    pendingDeleteRef.current = null;
  }

  function handleToastDismiss() {
    if (!pendingDeleteRef.current) return;
    // User dismissed early → fire delete immediately
    clearTimeout(pendingDeleteRef.current.timerId);
    deletePage(pendingDeleteRef.current.page.id);
    setPendingDelete(null);
    pendingDeleteRef.current = null;
  }

  // ── Render ─────────────────────────────────────────────────────────────────

  return (
    <>
      <div className="space-y-6">
        {/* Header — no Create button (scope: view/edit/delete only) */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-zinc-400 uppercase tracking-widest mb-1">
              Content
            </p>
            <h2 className="text-2xl font-bold text-zinc-900 tracking-tight">Pages</h2>
            <p className="text-zinc-500 text-sm mt-0.5">
              Edit content and SEO for your website pages.
            </p>
          </div>
        </div>

        <Card>
          {/* Search bar */}
          <div className="p-4 border-b border-zinc-100">
            <div className="relative max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
              <Input
                placeholder="Search pages…"
                className="pl-10 text-sm"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-zinc-50/70 border-b border-zinc-100">
                  <th className="px-6 py-3.5 text-xs font-bold text-zinc-500 uppercase tracking-wider">
                    Page
                  </th>
                  <th className="px-6 py-3.5 text-xs font-bold text-zinc-500 uppercase tracking-wider hidden md:table-cell">
                    Slug
                  </th>
                  <th className="px-6 py-3.5 text-xs font-bold text-zinc-500 uppercase tracking-wider hidden sm:table-cell">
                    Status
                  </th>
                  <th className="px-6 py-3.5 text-xs font-bold text-zinc-500 uppercase tracking-wider hidden lg:table-cell">
                    Updated
                  </th>
                  <th className="px-6 py-3.5 text-xs font-bold text-zinc-500 uppercase tracking-wider text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {loading ? (
                  Array.from({ length: 3 }).map((_, i) => (
                    <tr key={i}>
                      <td colSpan={5} className="px-6 py-4">
                        <div className="animate-pulse flex gap-4">
                          <div className="h-9 w-9 bg-zinc-100 rounded-lg shrink-0" />
                          <div className="flex-1 space-y-2 py-1">
                            <div className="h-3.5 bg-zinc-100 rounded w-1/3" />
                            <div className="h-3 bg-zinc-100 rounded w-1/4" />
                          </div>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : filteredPages.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-16 text-center">
                      <div className="flex flex-col items-center gap-2 text-zinc-400">
                        <FileText size={28} className="opacity-30" />
                        <p className="text-sm">
                          {search ? `No pages matching "${search}"` : 'No pages found.'}
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredPages.map((page) => (
                    <tr
                      key={page.id}
                      className="hover:bg-zinc-50/80 transition-colors group"
                    >
                      {/* Page title + icon */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-lg bg-zinc-100 flex items-center justify-center shrink-0 group-hover:bg-zinc-200 transition-colors">
                            {page.status === 'published' ? (
                              <Globe size={15} className="text-zinc-500" />
                            ) : (
                              <Clock size={15} className="text-zinc-400" />
                            )}
                          </div>
                          <div>
                            <p className="font-semibold text-zinc-900 text-sm leading-tight">
                              {page.title}
                            </p>
                            {page.meta_title && (
                              <p className="text-xs text-zinc-400 truncate max-w-[180px]">
                                {page.meta_title}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Slug */}
                      <td className="px-6 py-4 hidden md:table-cell">
                        <span className="text-xs font-mono text-zinc-500 bg-zinc-100 px-2 py-1 rounded-md">
                          /{page.slug}
                        </span>
                      </td>

                      {/* Status badge */}
                      <td className="px-6 py-4 hidden sm:table-cell">
                        <Badge variant={page.status === 'published' ? 'success' : 'default'}>
                          {page.status}
                        </Badge>
                      </td>

                      {/* Updated at */}
                      <td className="px-6 py-4 hidden lg:table-cell">
                        <span className="text-xs text-zinc-400">
                          {format(new Date(page.updated_at), 'MMM d, yyyy')}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Link to={`/pages/edit/${page.id}`}>
                            <Button
                              variant="ghost"
                              size="icon"
                              title="Edit page"
                              className="opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                              <Edit2 className="h-4 w-4 text-zinc-500" />
                            </Button>
                          </Link>
                          <Button
                            variant="ghost"
                            size="icon"
                            title="Delete page"
                            onClick={() => handleDeleteClick(page)}
                            className="opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <Trash2 className="h-4 w-4 text-red-400" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Footer count */}
          {!loading && filteredPages.length > 0 && (
            <div className="px-6 py-3 border-t border-zinc-100 bg-zinc-50/50">
              <p className="text-xs text-zinc-400">
                {filteredPages.length} page{filteredPages.length !== 1 ? 's' : ''}
                {search && ` matching "${search}"`}
              </p>
            </div>
          )}
        </Card>
      </div>

      {/* Undo Toast */}
      {pendingDelete && (
        <UndoToast
          // key={pendingDelete.page.id}
          //  key={toast.id} 
          message={`"${pendingDelete.page.title}" has been deleted.`}
          duration={UNDO_DURATION_MS}
          onUndo={handleUndo}
          onExpire={handleToastExpire}
          onDismiss={handleToastDismiss}
        />
      )}
    </>
  );
}