// components/form-engine/widgets.tsx
// All atomic field widgets used by the JsonFormEngine.
// Kept in one file to reduce import chatter — split if the project scales.

import React, { useState } from 'react';
import { Plus, Trash2, ChevronDown, ChevronUp, GripVertical, ExternalLink } from 'lucide-react';
import { Input, Textarea, Button } from '../UI';

// ─────────────────────────────────────────────────────────────────────────────
// Shared label + wrapper
// ─────────────────────────────────────────────────────────────────────────────

export function FieldLabel({ label }: { label: string }) {
  return (
    <label className="block text-xs font-semibold text-zinc-600 uppercase tracking-wider mb-1.5">
      {humanize(label)}
    </label>
  );
}

export function FieldWrapper({
  label,
  children,
  hint,
}: {
  label: string;
  children: React.ReactNode;
  hint?: string;
}) {
  return (
    <div className="space-y-1.5">
      <FieldLabel label={label} />
      {children}
      {hint && <p className="text-xs text-zinc-400">{hint}</p>}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// TextWidget — plain string, short
// ─────────────────────────────────────────────────────────────────────────────

export function TextWidget({
  fieldKey,
  value,
  onChange,
}: {
  fieldKey: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <FieldWrapper label={fieldKey}>
      <Input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={`Enter ${humanize(fieldKey).toLowerCase()}…`}
        className="text-sm"
      />
    </FieldWrapper>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// TextareaWidget — long string (description, answer, content)
// ─────────────────────────────────────────────────────────────────────────────

export function TextareaWidget({
  fieldKey,
  value,
  onChange,
}: {
  fieldKey: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <FieldWrapper label={fieldKey}>
      <Textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={`Enter ${humanize(fieldKey).toLowerCase()}…`}
        className="min-h-[90px] text-sm resize-y"
      />
    </FieldWrapper>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// UrlWidget — string keys ending in _url / _href / image / logo
// ─────────────────────────────────────────────────────────────────────────────

export function UrlWidget({
  fieldKey,
  value,
  onChange,
}: {
  fieldKey: string;
  value: string;
  onChange: (v: string) => void;
}) {
  const isImage =
    fieldKey.includes('image') || fieldKey.includes('logo') || fieldKey.includes('banner');

  return (
    <FieldWrapper label={fieldKey} hint={isImage ? 'Absolute URL or /relative path' : undefined}>
      <div className="space-y-2">
        <div className="flex gap-2">
          <Input
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={isImage ? '/images/photo.jpg or https://…' : 'https://…'}
            className="text-sm font-mono flex-1"
          />
          {value && (
            <a
              href={value}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center px-3 border border-zinc-200 rounded-lg text-zinc-500 hover:text-zinc-900 hover:border-zinc-400 transition-colors"
              title="Open URL"
            >
              <ExternalLink size={14} />
            </a>
          )}
        </div>
        {isImage && value && (
          <div className="w-full h-20 rounded-lg overflow-hidden border border-zinc-200 bg-zinc-50">
            <img
              src={value}
              alt="preview"
              className="w-full h-full object-cover object-center"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = 'none';
              }}
            />
          </div>
        )}
      </div>
    </FieldWrapper>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// NumberWidget
// ─────────────────────────────────────────────────────────────────────────────

export function NumberWidget({
  fieldKey,
  value,
  onChange,
}: {
  fieldKey: string;
  value: number;
  onChange: (v: number) => void;
}) {
  return (
    <FieldWrapper label={fieldKey}>
      <Input
        type="number"
        value={String(value)}
        onChange={(e) => onChange(Number(e.target.value))}
        className="text-sm w-32"
      />
    </FieldWrapper>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// TagListEditor — string[]
// Chips with add/remove. Used for list_items, images[], etc.
// ─────────────────────────────────────────────────────────────────────────────

export function TagListEditor({
  fieldKey,
  value,
  onChange,
}: {
  fieldKey: string;
  value: string[];
  onChange: (v: string[]) => void;
}) {
  const [draft, setDraft] = useState('');

  const add = () => {
    const trimmed = draft.trim();
    if (!trimmed) return;
    onChange([...value, trimmed]);
    setDraft('');
  };

  const remove = (i: number) => {
    onChange(value.filter((_, idx) => idx !== i));
  };

  const update = (i: number, v: string) => {
    const next = [...value];
    next[i] = v;
    onChange(next);
  };

  return (
    <FieldWrapper label={fieldKey}>
      <div className="space-y-2">
        {value.map((item, i) => (
          <div key={i} className="flex gap-2 items-center">
            <Input
              value={item}
              onChange={(e) => update(i, e.target.value)}
              className="text-sm flex-1"
            />
            <button
              type="button"
              onClick={() => remove(i)}
              className="p-2 text-zinc-400 hover:text-red-500 transition-colors rounded-lg hover:bg-red-50"
            >
              <Trash2 size={14} />
            </button>
          </div>
        ))}
        <div className="flex gap-2">
          <Input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), add())}
            placeholder={`Add ${humanize(fieldKey).toLowerCase()} item…`}
            className="text-sm flex-1"
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={add}
            className="shrink-0"
          >
            <Plus size={14} className="mr-1" />
            Add
          </Button>
        </div>
      </div>
    </FieldWrapper>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// RepeatableGroup — object[]
// Each item renders as an inline expandable card.
// Supports add and remove. Items are collapsible.
// ─────────────────────────────────────────────────────────────────────────────

interface RepeatableGroupProps {
  fieldKey: string;
  value: Record<string, unknown>[];
  onChange: (v: Record<string, unknown>[]) => void;
  renderItem: (
    item: Record<string, unknown>,
    index: number,
    onItemChange: (updated: Record<string, unknown>) => void
  ) => React.ReactNode;
  itemLabel?: (item: Record<string, unknown>, index: number) => string;
}

export function RepeatableGroup({
  fieldKey,
  value,
  onChange,
  renderItem,
  itemLabel,
}: RepeatableGroupProps) {
  const [openIndexes, setOpenIndexes] = useState<Set<number>>(new Set());

  const toggle = (i: number) => {
    setOpenIndexes((prev) => {
      const next = new Set(prev);
      next.has(i) ? next.delete(i) : next.add(i);
      return next;
    });
  };

  const updateItem = (i: number, updated: Record<string, unknown>) => {
    const next = [...value];
    next[i] = updated;
    onChange(next);
  };

  const removeItem = (i: number) => {
    const next = value.filter((_, idx) => idx !== i);
    onChange(next);
    setOpenIndexes((prev) => {
      const next2 = new Set<number>();
      prev.forEach((v) => { if (v < i) next2.add(v); else if (v > i) next2.add(v - 1); });
      return next2;
    });
  };

  const addItem = () => {
    const template = value.length > 0
      ? Object.fromEntries(Object.keys(value[0]).map((k) => [k, typeof value[0][k] === 'number' ? 0 : '']))
      : {};
    const newIndex = value.length;
    onChange([...value, template]);
    setOpenIndexes((prev) => new Set(prev).add(newIndex));
  };

  const defaultLabel = (item: Record<string, unknown>, i: number) => {
    // Try common label keys
    const labelKey = ['title', 'name', 'question', 'nav_label', 'label'].find((k) => item[k]);
    return labelKey ? String(item[labelKey]) : `Item ${i + 1}`;
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <FieldLabel label={fieldKey} />
        <span className="text-xs text-zinc-400 font-mono">{value.length} item{value.length !== 1 ? 's' : ''}</span>
      </div>

      <div className="space-y-2">
        {value.map((item, i) => {
          const isOpen = openIndexes.has(i);
          const label = itemLabel ? itemLabel(item, i) : defaultLabel(item, i);

          return (
            <div
              key={i}
              className="border border-zinc-200 rounded-xl overflow-hidden bg-white"
              style={{ boxShadow: isOpen ? '0 2px 8px rgba(0,0,0,0.06)' : 'none' }}
            >
              {/* Card header */}
              <div
                className="flex items-center gap-3 px-4 py-3 cursor-pointer hover:bg-zinc-50 transition-colors select-none"
                onClick={() => toggle(i)}
              >
                <GripVertical size={14} className="text-zinc-300 shrink-0" />
                <span className="flex-1 text-sm font-medium text-zinc-800 truncate">{label}</span>
                <span className="text-xs text-zinc-400 font-mono mr-1">#{i + 1}</span>
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); removeItem(i); }}
                  className="p-1.5 text-zinc-400 hover:text-red-500 transition-colors rounded-lg hover:bg-red-50"
                >
                  <Trash2 size={13} />
                </button>
                {isOpen ? (
                  <ChevronUp size={15} className="text-zinc-400 shrink-0" />
                ) : (
                  <ChevronDown size={15} className="text-zinc-400 shrink-0" />
                )}
              </div>

              {/* Expanded content */}
              {isOpen && (
                <div className="px-4 pb-4 pt-1 border-t border-zinc-100 space-y-4">
                  {renderItem(item, i, (updated) => updateItem(i, updated))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={addItem}
        className="w-full border-dashed text-zinc-500 hover:text-zinc-800 hover:border-zinc-400"
      >
        <Plus size={14} className="mr-1.5" />
        Add {humanize(fieldKey)} Item
      </Button>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Fieldset — nested plain object (not array)
// Collapsible section with a styled header.
// ─────────────────────────────────────────────────────────────────────────────

export function Fieldset({
  label,
  children,
  defaultOpen = true,
}: {
  label: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="border border-zinc-200 rounded-xl overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-4 py-3 bg-zinc-50 hover:bg-zinc-100 transition-colors text-left"
      >
        <span className="text-xs font-bold text-zinc-700 uppercase tracking-wider">
          {humanize(label)}
        </span>
        {open ? (
          <ChevronUp size={15} className="text-zinc-400" />
        ) : (
          <ChevronDown size={15} className="text-zinc-400" />
        )}
      </button>
      {open && (
        <div className="p-4 space-y-4 bg-white">
          {children}
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Utility
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Convert snake_case / camelCase field keys to human-readable labels.
 * e.g. "cta_text" → "Cta Text", "nav_label" → "Nav Label"
 */
export function humanize(key: string): string {
  return key
    .replace(/_/g, ' ')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}