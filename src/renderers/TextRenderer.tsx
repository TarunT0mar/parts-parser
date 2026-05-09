/**
 * @fileoverview TextRenderer — renders a `TextPart` as Markdown or plain text.
 *
 * Markdown mode delegates to `react-markdown`. Fenced code blocks inside the
 * Markdown are syntax-highlighted via the same Prism highlighter used by
 * `CodeRenderer`, keeping visual consistency without introducing a second
 * code path.
 *
 * Importing this module registers the renderer with the default registry as
 * a side effect, so `AIRenderer` will pick it up automatically.
 */

import React from "react";
import Markdown from "react-markdown";
import type { Components } from "react-markdown";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";
import type { RendererProps } from "../core/RendererRegistry";
import { registry } from "../core/RendererRegistry";

// ---------------------------------------------------------------------------
// Markdown component overrides
// ---------------------------------------------------------------------------

/**
 * Custom `pre` handler: strips the default `<pre>` wrapper so
 * `SyntaxHighlighter` (rendered by our `code` override below) controls
 * its own container and we never get nested `<pre>` elements.
 */
function MarkdownPre({
  children,
}: React.HTMLAttributes<HTMLPreElement>): React.ReactElement {
  return <>{children}</>;
}

/**
 * Custom `code` handler used inside `react-markdown`.
 *
 * Routing logic:
 * - `className` contains `language-*`  → fenced block → syntax-highlight it.
 * - No language class                   → inline code  → render plain `<code>`.
 *
 * Using `PreTag="div"` on SyntaxHighlighter removes the inner `<pre>` since
 * `MarkdownPre` already stripped the outer one.
 */
function MarkdownCode({
  children,
  className,
}: React.HTMLAttributes<HTMLElement>): React.ReactElement {
  const language = /language-(\w+)/.exec(className ?? "")?.[1];

  if (language) {
    return (
      <SyntaxHighlighter
        language={language}
        style={oneDark}
        PreTag="div"
        customStyle={fencedBlockStyle}
        codeTagProps={{ style: codeTagStyle }}
      >
        {String(children).replace(/\n$/, "")}
      </SyntaxHighlighter>
    );
  }

  return <code style={inlineCodeStyle}>{children}</code>;
}

/**
 * Stable `components` map — defined outside the component to avoid
 * creating a new object reference on every render.
 */
const markdownComponents: Components = {
  pre: MarkdownPre,
  code: MarkdownCode,
};

// ---------------------------------------------------------------------------
// TextRenderer
// ---------------------------------------------------------------------------

/**
 * Renders a {@link TextPart} as formatted content.
 *
 * - `format: "markdown"` (default): renders via `react-markdown`.
 *   Headings, lists, inline code, and fenced code blocks are all handled.
 * - `format: "plain"`: renders inside a `<pre>` with no Markdown processing.
 *
 * @example
 * ```tsx
 * registry.register("text", TextRenderer);
 * // or just import this file — it self-registers.
 * ```
 */
export function TextRenderer({
  part,
}: RendererProps<"text">): React.ReactElement {
  if (part.format === "plain") {
    return <pre style={plainStyle}>{part.content}</pre>;
  }

  return (
    <Markdown components={markdownComponents}>{part.content}</Markdown>
  );
}

TextRenderer.displayName = "TextRenderer";

// ---------------------------------------------------------------------------
// Minimal inline styles (structural only)
// ---------------------------------------------------------------------------

const plainStyle: React.CSSProperties = {
  fontFamily:
    '"Fira Code", "Cascadia Code", ui-monospace, SFMono-Regular, Menlo, monospace',
  fontSize: "0.875rem",
  overflowX: "auto",
  whiteSpace: "pre-wrap",
  wordBreak: "break-word",
};

const inlineCodeStyle: React.CSSProperties = {
  fontFamily:
    '"Fira Code", "Cascadia Code", ui-monospace, SFMono-Regular, Menlo, monospace',
  fontSize: "0.85em",
  padding: "0.1em 0.35em",
  borderRadius: "0.2em",
  background: "rgba(0,0,0,0.06)",
};

const fencedBlockStyle: React.CSSProperties = {
  margin: "0.75em 0",
  borderRadius: "0.5rem",
  fontSize: "0.875rem",
  overflowX: "auto",
};

const codeTagStyle: React.CSSProperties = {
  fontFamily:
    '"Fira Code", "Cascadia Code", ui-monospace, SFMono-Regular, Menlo, monospace',
};

// ---------------------------------------------------------------------------
// Self-registration
// ---------------------------------------------------------------------------

/**
 * Registers `TextRenderer` with the default global registry.
 * Called automatically when this module is imported.
 */
registry.register("text", TextRenderer);
