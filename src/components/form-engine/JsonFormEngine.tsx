// components/form-engine/JsonFormEngine.tsx
// Recursive form generator. Inspects a JSON value's shape and renders
// the appropriate widget automatically. Zero hardcoded field names.
//
// Detection priority (per field):
//   1. Value is null/undefined         → skip
//   2. Value is boolean                → toggle (not common in this project, included for completeness)
//   3. Value is number                 → NumberWidget
//   4. Key hints URL/image             → UrlWidget
//   5. Value is string, key hints long → TextareaWidget
//   6. Value is string                 → TextWidget
//   7. Value is string[]               → TagListEditor
//   8. Value is object[]               → RepeatableGroup (recursive per item)
//   9. Value is plain object           → Fieldset (recursive)

import React from "react";
import {
  TextWidget,
  TextareaWidget,
  UrlWidget,
  NumberWidget,
  TagListEditor,
  RepeatableGroup,
  Fieldset,
} from "./Widgets";

// ─────────────────────────────────────────────────────────────────────────────
// Key hint matchers
// ─────────────────────────────────────────────────────────────────────────────

const URL_KEY_HINTS = [
  "_url",
  "_href",
  "image",
  "logo",
  "banner",
  "photo",
  "icon",
  "src",
  "thumbnail",
];
const LONG_TEXT_KEY_HINTS = [
  "description",
  "answer",
  "content",
  "body",
  "summary",
  "bio",
  "note",
  "text",
];

function isUrlKey(key: string): boolean {
  const lower = key.toLowerCase();
  return URL_KEY_HINTS.some((hint) => lower.includes(hint));
}

function isLongTextKey(key: string): boolean {
  const lower = key.toLowerCase();
  return LONG_TEXT_KEY_HINTS.some((hint) => lower.includes(hint));
}

function isStringArray(val: unknown): val is string[] {
  return Array.isArray(val) && val.every((v) => typeof v === "string");
}

function isObjectArray(val: unknown): val is Record<string, unknown>[] {
  return (
    Array.isArray(val) &&
    val.length >= 0 &&
    (val.length === 0 || (typeof val[0] === "object" && val[0] !== null))
  );
}

function isPlainObject(val: unknown): val is Record<string, unknown> {
  return typeof val === "object" && val !== null && !Array.isArray(val);
}

// ─────────────────────────────────────────────────────────────────────────────
// FieldRenderer — renders a single key-value pair from a JSON object
// ─────────────────────────────────────────────────────────────────────────────

interface FieldRendererProps {
  fieldKey: string;
  value: unknown;
  onChange: (updated: unknown) => void;
  depth?: number;
}

export function FieldRenderer({
  fieldKey,
  value,
  onChange,
  depth = 0,
}: FieldRendererProps) {
  // Skip null/undefined
  if (value === null || value === undefined) return null;

  // Number
  if (typeof value === "number") {
    return (
      <NumberWidget fieldKey={fieldKey} value={value} onChange={onChange} />
    );
  }

  // String
  if (typeof value === "string") {
    if (isUrlKey(fieldKey)) {
      return (
        <UrlWidget
          fieldKey={fieldKey}
          value={value}
          onChange={(v) => onChange(v)}
        />
      );
    }
    if (isLongTextKey(fieldKey)) {
      return (
        <TextareaWidget
          fieldKey={fieldKey}
          value={value}
          onChange={(v) => onChange(v)}
        />
      );
    }
    return (
      <TextWidget
        fieldKey={fieldKey}
        value={value}
        onChange={(v) => onChange(v)}
      />
    );
  }

  // String array
  if (isStringArray(value)) {
    return (
      <TagListEditor
        fieldKey={fieldKey}
        value={value}
        onChange={(v) => onChange(v)}
      />
    );
  }

  // Object array — RepeatableGroup with recursive item rendering
  if (isObjectArray(value)) {
    return (
      <RepeatableGroup
        fieldKey={fieldKey}
        value={value}
        onChange={(v) => onChange(v)}
        renderItem={(item, _index, onItemChange) => (
          <JsonFormEngine
            data={item}
            onChange={onItemChange}
            depth={depth + 1}
          />
        )}
      />
    );
  }

  // Plain object — Fieldset with recursive rendering
  if (isPlainObject(value)) {
    return (
      <Fieldset label={fieldKey} defaultOpen={depth === 0}>
        <JsonFormEngine
          data={value}
          onChange={(updated) => onChange(updated)}
          depth={depth + 1}
        />
      </Fieldset>
    );
  }

  // Boolean (edge case)
  if (typeof value === "boolean") {
    return (
      <div className="flex items-center gap-3">
        <label className="text-xs font-semibold text-zinc-600 uppercase tracking-wider">
          {fieldKey.replace(/_/g, " ")}
        </label>
        <input
          type="checkbox"
          checked={value}
          onChange={(e) => onChange(e.target.checked)}
          className="w-4 h-4 rounded accent-zinc-900"
        />
      </div>
    );
  }

  return null;
}

// ─────────────────────────────────────────────────────────────────────────────
// JsonFormEngine — main export
// Iterates over a JSON object's keys and renders each with FieldRenderer.
// onChange receives the entire updated object (immutable update pattern).
// ─────────────────────────────────────────────────────────────────────────────

interface JsonFormEngineProps {
  data: Record<string, unknown>;
  onChange: (updated: Record<string, unknown>) => void;
  depth?: number;
  /** Optionally skip specific top-level keys (e.g. 'id', internal fields). */
  skipKeys?: string[];
}

export default function JsonFormEngine({
  data,
  onChange,
  depth = 0,
  skipKeys = ["id", "__v", "created_at"],
}: JsonFormEngineProps) {
  const handleFieldChange = (key: string, newValue: unknown) => {
    onChange({ ...data, [key]: newValue });
  };

  return (
    <div className="space-y-5">
      {Object.entries(data)
        .filter(([key]) => !skipKeys.includes(key))
        .map(([key, value]) => {
          const props = {
            fieldKey: key,
            value,
            onChange: (updated: unknown) => handleFieldChange(key, updated),
            depth,
          };

          return React.createElement(FieldRenderer, {
            ...props,
            key: `${depth}-${key}`,
          });
        })}
    </div>
  );
}
