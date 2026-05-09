/**
 * @fileoverview CodeRenderer — renders a `CodePart` as a syntax-highlighted
 * code block with an optional header (filename / title / language) and a
 * copy-to-clipboard button.
 *
 * Importing this module registers the renderer with the default registry as
 * a side effect, so `AIRenderer` will pick it up automatically.
 */

import React, { useState, useCallback } from "react";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";
import type { RendererProps } from "../core/RendererRegistry";
import { registry } from "../core/RendererRegistry";

// ---------------------------------------------------------------------------
// Copy button
// ---------------------------------------------------------------------------

interface CopyButtonProps {
  code: string;
}

/**
 * Standalone copy-to-clipboard button.
 * Shows brief "Copied!" feedback then resets automatically.
 */
function CopyButton({ code }: CopyButtonProps): React.ReactElement {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard API unavailable (e.g. non-secure context) — silently ignore
    }
  }, [code]);

  return (
    <button
      onClick={handleCopy}
      aria-label={copied ? "Copied to clipboard" : "Copy code to clipboard"}
      style={copyButtonStyle}
    >
      {copied ? "Copied!" : "Copy"}
    </button>
  );
}

// ---------------------------------------------------------------------------
// Code block header
// ---------------------------------------------------------------------------

interface CodeHeaderProps {
  label: string | undefined;
  code: string;
}

/**
 * Top bar that shows a filename / title / language label on the left
 * and the copy button on the right. Omitted entirely when there is nothing
 * to show (no label and the copy button is not needed — copy is always shown).
 */
function CodeHeader({ label, code }: CodeHeaderProps): React.ReactElement {
  return (
    <div style={headerStyle}>
      <span style={labelStyle}>{label ?? ""}</span>
      <CopyButton code={code} />
    </div>
  );
}

// ---------------------------------------------------------------------------
// CodeRenderer
// ---------------------------------------------------------------------------

/**
 * Renders a {@link CodePart} as a syntax-highlighted block.
 *
 * - Uses Prism via `react-syntax-highlighter` for highlighting.
 * - Displays a header bar with an optional filename/title/language label
 *   and a copy-to-clipboard button.
 * - Horizontally scrollable so long lines never break layout.
 *
 * @example
 * ```tsx
 * registry.register("code", CodeRenderer);
 * // or just import this file — it self-registers.
 * ```
 */
export function CodeRenderer({
  part,
}: RendererProps<"code">): React.ReactElement {
  // Resolve the most descriptive label available for the header
  const headerLabel = part.filename ?? part.title ?? part.language;

  return (
    <div style={wrapperStyle}>
      <CodeHeader label={headerLabel} code={part.code} />
      <SyntaxHighlighter
        language={part.language ?? "text"}
        style={oneDark}
        // Suppress the SyntaxHighlighter-generated <pre> wrapper — layout is
        // owned by our outer div so overflow and padding are fully controlled.
        PreTag="div"
        customStyle={highlighterStyle}
        codeTagProps={{ style: codeTagStyle }}
      >
        {part.code}
      </SyntaxHighlighter>
    </div>
  );
}

CodeRenderer.displayName = "CodeRenderer";

// ---------------------------------------------------------------------------
// Minimal inline styles (structural only — no decorative theming)
// ---------------------------------------------------------------------------

const wrapperStyle: React.CSSProperties = {
  borderRadius: "0.5rem",
  overflow: "hidden",
  maxWidth: "100%",
};

const headerStyle: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  padding: "0.375rem 0.75rem",
  background: "#282c34",
  borderBottom: "1px solid rgba(255,255,255,0.08)",
};

const labelStyle: React.CSSProperties = {
  fontSize: "0.75rem",
  fontFamily: "monospace",
  color: "rgba(255,255,255,0.55)",
  letterSpacing: "0.02em",
};

const copyButtonStyle: React.CSSProperties = {
  background: "transparent",
  border: "1px solid rgba(255,255,255,0.2)",
  borderRadius: "0.25rem",
  color: "rgba(255,255,255,0.7)",
  cursor: "pointer",
  fontSize: "0.7rem",
  fontFamily: "inherit",
  padding: "0.15rem 0.5rem",
  lineHeight: 1.5,
  transition: "border-color 0.15s, color 0.15s",
};

const highlighterStyle: React.CSSProperties = {
  margin: 0,
  borderRadius: 0,
  overflowX: "auto",
  fontSize: "0.875rem",
};

const codeTagStyle: React.CSSProperties = {
  fontFamily:
    '"Fira Code", "Cascadia Code", ui-monospace, SFMono-Regular, Menlo, monospace',
};

// ---------------------------------------------------------------------------
// Self-registration
// ---------------------------------------------------------------------------

/**
 * Registers `CodeRenderer` with the default global registry.
 * Called automatically when this module is imported.
 */
registry.register("code", CodeRenderer);
