/**
 * @fileoverview KeypointsRenderer — renders a `KeypointsPart` as a clean,
 * AI-style bullet or numbered list with optional heading, depth indentation,
 * and per-item custom markers.
 *
 * Importing this module registers the renderer with the default registry as
 * a side effect, so `AIRenderer` will pick it up automatically.
 */

import React from "react";
import type { KeypointItem } from "../core/types";
import type { RendererProps } from "../core/RendererRegistry";
import { registry } from "../core/RendererRegistry";

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

/** Horizontal indent applied per depth level. */
const DEPTH_INDENT_REM = 1.5;

/** Default bullet symbol for unordered items with no custom marker. */
const DEFAULT_BULLET = "•";

/** Fallback bullet for nested unordered items (depth > 0). */
const NESTED_BULLET = "◦";

// ---------------------------------------------------------------------------
// Ordered item — numbered badge + text
// ---------------------------------------------------------------------------

interface OrderedItemProps {
  item: KeypointItem;
  /** 1-based display index within the flat item array. */
  index: number;
}

function OrderedItem({ item, index }: OrderedItemProps): React.ReactElement {
  const depth = item.depth ?? 0;

  return (
    <li
      style={{
        ...itemBaseStyle,
        paddingLeft: `${depth * DEPTH_INDENT_REM}rem`,
      }}
    >
      {/* Number badge */}
      <span style={numberBadgeStyle} aria-hidden="true">
        {item.marker ?? index}
      </span>

      <span style={itemTextStyle}>{item.text}</span>
    </li>
  );
}

// ---------------------------------------------------------------------------
// Unordered item — dot / emoji marker + text
// ---------------------------------------------------------------------------

interface UnorderedItemProps {
  item: KeypointItem;
}

function UnorderedItem({ item }: UnorderedItemProps): React.ReactElement {
  const depth = item.depth ?? 0;

  // Prefer explicit marker, then depth-aware default
  const bullet = item.marker ?? (depth === 0 ? DEFAULT_BULLET : NESTED_BULLET);

  // Emoji/icon markers (multi-char or non-ASCII) get extra horizontal room
  const isRichMarker = [...bullet].length > 1 || bullet.charCodeAt(0) > 127;

  return (
    <li
      style={{
        ...itemBaseStyle,
        paddingLeft: `${depth * DEPTH_INDENT_REM}rem`,
      }}
    >
      <span
        style={{
          ...bulletStyle,
          ...(isRichMarker ? richMarkerStyle : {}),
          // Nested bullets are slightly smaller and muted
          ...(depth > 0 && !item.marker ? nestedBulletStyle : {}),
        }}
        aria-hidden="true"
      >
        {bullet}
      </span>

      <span style={itemTextStyle}>{item.text}</span>
    </li>
  );
}

// ---------------------------------------------------------------------------
// KeypointsRenderer
// ---------------------------------------------------------------------------

/**
 * Renders a {@link KeypointsPart} as a styled list.
 *
 * - `listStyle: "ordered"` — numbered badges, suitable for ranked or
 *   step-by-step content.
 * - `listStyle: "unordered"` (default) — bullet dots with depth indentation,
 *   suitable for takeaways, features, and summaries.
 *
 * Per-item `marker` overrides the default bullet/number for both list styles,
 * enabling emoji annotations (e.g. `"✅"`, `"⚠️"`, `"→"`).
 *
 * @example
 * ```tsx
 * registry.register("keypoints", KeypointsRenderer);
 * // or just import this file — it self-registers.
 * ```
 */
export function KeypointsRenderer({
  part,
}: RendererProps<"keypoints">): React.ReactElement {
  const isOrdered = part.listStyle === "ordered";

  return (
    <div style={wrapperStyle}>
      {/* Optional section heading */}
      {part.heading && <p style={headingStyle}>{part.heading}</p>}

      {/* Item list — rendered as a semantic <ol> or <ul> */}
      {isOrdered ? (
        <ol style={listStyle}>
          {part.items.map((item, i) => (
            <OrderedItem
              key={item.id ?? i}
              item={item}
              index={i + 1}
            />
          ))}
        </ol>
      ) : (
        <ul style={listStyle}>
          {part.items.map((item, i) => (
            <UnorderedItem key={item.id ?? i} item={item} />
          ))}
        </ul>
      )}
    </div>
  );
}

KeypointsRenderer.displayName = "KeypointsRenderer";

// ---------------------------------------------------------------------------
// Styles
// ---------------------------------------------------------------------------

const wrapperStyle: React.CSSProperties = {
  margin: "0.5rem 0",
};

const headingStyle: React.CSSProperties = {
  margin: "0 0 0.6rem",
  fontSize: "0.8rem",
  fontWeight: 700,
  letterSpacing: "0.06em",
  textTransform: "uppercase",
  color: "#888",
};

const listStyle: React.CSSProperties = {
  listStyle: "none",
  margin: 0,
  padding: 0,
  display: "flex",
  flexDirection: "column",
  gap: "0.45rem",
};

const itemBaseStyle: React.CSSProperties = {
  display: "flex",
  alignItems: "baseline",
  gap: "0.6rem",
  lineHeight: 1.55,
};

/* ---- Ordered number badge ---- */

const numberBadgeStyle: React.CSSProperties = {
  flexShrink: 0,
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  width: "1.35rem",
  height: "1.35rem",
  borderRadius: "50%",
  background: "#eff6ff",
  border: "1px solid #bfdbfe",
  color: "#2563eb",
  fontSize: "0.7rem",
  fontWeight: 700,
  fontVariantNumeric: "tabular-nums",
  lineHeight: 1,
};

/* ---- Unordered bullet ---- */

const bulletStyle: React.CSSProperties = {
  flexShrink: 0,
  width: "1.35rem",
  textAlign: "center",
  color: "#3b82f6",
  fontWeight: 700,
  fontSize: "1.1em",
  lineHeight: 1,
  userSelect: "none",
};

const richMarkerStyle: React.CSSProperties = {
  fontSize: "1em",
  color: "inherit",
  fontWeight: "normal",
};

const nestedBulletStyle: React.CSSProperties = {
  color: "#94a3b8",
  fontSize: "0.85em",
};

/* ---- Item text ---- */

const itemTextStyle: React.CSSProperties = {
  flex: 1,
  fontSize: "0.9375rem",
  color: "#1e293b",
};

// ---------------------------------------------------------------------------
// Self-registration
// ---------------------------------------------------------------------------

registry.register("keypoints", KeypointsRenderer);
