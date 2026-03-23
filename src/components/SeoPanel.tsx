// components/SeoPanel.tsx
// Always-visible SEO sidebar card — slug, meta title, meta description.

import React from 'react';
import { Search } from 'lucide-react';
import { Input, Textarea, Card } from './UI';

interface SeoPanelProps {
  slug: string;
  metaTitle: string;
  metaDescription: string;
  onChange: (field: 'slug' | 'meta_title' | 'meta_description', value: string) => void;
  disabled?: boolean;
}

const SEO_TITLE_LIMIT = 60;
const SEO_DESC_LIMIT = 160;

export default function SeoPanel({
  slug,
  metaTitle,
  metaDescription,
  onChange,
  disabled = false,
}: SeoPanelProps) {
  const titleLen = metaTitle.length;
  const descLen = metaDescription.length;

  const titleColor =
    titleLen > SEO_TITLE_LIMIT ? '#ef4444' : titleLen > SEO_TITLE_LIMIT * 0.85 ? '#f59e0b' : '#22c55e';
  const descColor =
    descLen > SEO_DESC_LIMIT ? '#ef4444' : descLen > SEO_DESC_LIMIT * 0.85 ? '#f59e0b' : '#22c55e';

  return (
    <Card className="p-5 space-y-5">
      {/* Header */}
      <div className="flex items-center gap-2 pb-1 border-b border-zinc-100">
        <div className="w-7 h-7 rounded-md bg-zinc-900 flex items-center justify-center">
          <Search className="h-3.5 w-3.5 text-white" />
        </div>
        <h3 className="font-semibold text-zinc-900 text-sm tracking-tight">SEO Settings</h3>
      </div>

      {/* Slug */}
      <div className="space-y-1.5">
        <label className="block text-xs font-semibold text-zinc-600 uppercase tracking-wider">
          URL Slug
        </label>
        <div className="flex items-center">
          <span className="px-3 py-2 bg-zinc-50 border border-r-0 border-zinc-200 rounded-l-lg text-zinc-400 text-sm font-mono select-none">
            /
          </span>
          <Input
            value={slug}
            onChange={(e) => onChange('slug', e.target.value.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, ''))}
            className="rounded-l-none font-mono text-sm"
            placeholder="page-slug"
            disabled={disabled}
          />
        </div>
        <p className="text-xs text-zinc-400">Only lowercase letters, numbers, and hyphens.</p>
      </div>

      {/* Meta Title */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <label className="block text-xs font-semibold text-zinc-600 uppercase tracking-wider">
            Meta Title
          </label>
          <span style={{ color: titleColor }} className="text-xs font-mono font-semibold">
            {titleLen}/{SEO_TITLE_LIMIT}
          </span>
        </div>
        <Input
          value={metaTitle}
          onChange={(e) => onChange('meta_title', e.target.value)}
          placeholder="Page title for search engines"
          disabled={disabled}
          className="text-sm"
        />
        {titleLen > SEO_TITLE_LIMIT && (
          <p className="text-xs text-red-500">Title exceeds recommended length — search engines may truncate it.</p>
        )}
      </div>

      {/* Meta Description */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <label className="block text-xs font-semibold text-zinc-600 uppercase tracking-wider">
            Meta Description
          </label>
          <span style={{ color: descColor }} className="text-xs font-mono font-semibold">
            {descLen}/{SEO_DESC_LIMIT}
          </span>
        </div>
        <Textarea
          value={metaDescription}
          onChange={(e) => onChange('meta_description', e.target.value)}
          placeholder="Brief description shown in search results…"
          className="min-h-22.5 text-sm resize-none"
          disabled={disabled}
        />
        {descLen > SEO_DESC_LIMIT && (
          <p className="text-xs text-red-500">Description exceeds recommended length.</p>
        )}
      </div>

      {/* Google preview */}
      {(metaTitle || metaDescription || slug) && (
        <div
          className="rounded-lg p-3 space-y-0.5"
          style={{ background: '#f8f9fa', border: '1px solid #e8eaed' }}
        >
          <p className="text-[11px] text-zinc-400 font-semibold uppercase tracking-wider mb-1.5">
            Search Preview
          </p>
          <p
            className="text-sm truncate"
            style={{ color: '#1a0dab', fontFamily: 'Arial, sans-serif' }}
          >
            {metaTitle || 'Page Title'}
          </p>
          <p
            className="text-xs"
            style={{ color: '#006621', fontFamily: 'Arial, sans-serif' }}
          >
            yoursite.com/{slug || 'page-slug'}
          </p>
          <p
            className="text-xs leading-relaxed"
            style={{
              color: '#545454',
              fontFamily: 'Arial, sans-serif',
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
            }}
          >
            {metaDescription || 'Meta description will appear here…'}
          </p>
        </div>
      )}
    </Card>
  );
}