/**
 * @fileoverview Main orchestrator component for parts-parser.
 *
 * `AIRenderer` accepts an array of `AIRenderPart` objects (e.g. from the
 * Vercel AI SDK streaming response) and renders each one by delegating to
 * the appropriate component in a {@link RendererRegistryInstance}.
 *
 * ## Minimal usage
 * ```tsx
 * import { AIRenderer, registry } from "parts-parser";
 * import { TextRenderer } from "./renderers/TextRenderer";
 *
 * registry.register("text", TextRenderer);
 *
 * function Chat() {
 *   return <AIRenderer parts={message.parts} />;
 * }
 * ```
 *
 * ## Custom registry (e.g. for testing)
 * ```tsx
 * const testRegistry = new RendererRegistryInstance();
 * testRegistry.register("text", MockTextRenderer);
 *
 * render(<AIRenderer parts={parts} registry={testRegistry} />);
 * ```
 */

import React from "react";
import type { AIRenderPart } from "./types";
import type {
  FallbackRendererProps,
  FallbackRendererComponent,
} from "./RendererRegistry";
import {
  registry as defaultRegistry,
  RendererRegistryInstance,
} from "./RendererRegistry";

// ---------------------------------------------------------------------------
// UnknownRenderer — default fallback
// ---------------------------------------------------------------------------

/**
 * Default fallback rendered when a part's `type` has no registered renderer
 * and no custom fallback has been set on the registry.
 *
 * In development builds this logs a warning so authors know which type is
 * unhandled. In production it renders nothing, keeping the UI clean.
 *
 * Replace this behaviour by calling `registry.setFallback(YourComponent)`
 * before rendering.
 */
export const UnknownRenderer: FallbackRendererComponent = ({
  partType,
}: FallbackRendererProps) => {
  if (process.env.NODE_ENV !== "production") {
    console.warn(
      `[parts-parser] No renderer registered for part type "${partType}". ` +
        `Register one with registry.register("${partType}", YourComponent) ` +
        `or set a fallback with registry.setFallback(FallbackComponent).`,
    );
  }
  return null;
};

UnknownRenderer.displayName = "UnknownRenderer";

// ---------------------------------------------------------------------------
// AIRenderer props
// ---------------------------------------------------------------------------

/**
 * Props for {@link AIRenderer}.
 */
export interface AIRendererProps {
  /**
   * The array of AI message parts to render.
   * Typically sourced from a Vercel AI SDK `UIMessage.parts` field.
   *
   * @example
   * ```tsx
   * const { messages } = useChat();
   * <AIRenderer parts={messages[0].parts} />
   * ```
   */
  parts: AIRenderPart[];

  /**
   * Optional CSS class name applied to the root wrapper `<div>`.
   * Use to inject layout or spacing from the consuming application.
   */
  className?: string;

  /**
   * Optional registry instance to use for renderer resolution.
   *
   * Defaults to the global {@link registry} singleton.
   * Pass a custom instance for testing or multi-tenant scenarios where
   * different parts of the app need different renderer sets.
   *
   * @default registry (global singleton)
   */
  registry?: RendererRegistryInstance;
}

// ---------------------------------------------------------------------------
// Per-part rendering helper
// ---------------------------------------------------------------------------

/**
 * Resolves and renders a single `AIRenderPart` using the given registry.
 *
 * Resolution order (mirrors {@link RendererRegistryInstance.resolve}):
 * 1. Type-specific registered renderer.
 * 2. Registry fallback renderer.
 * 3. {@link UnknownRenderer} (built-in last resort).
 *
 * The `key` prop is applied here so the parent list render stays clean.
 */
function renderPart(
  part: AIRenderPart,
  index: number,
  reg: RendererRegistryInstance,
): React.ReactElement | null {
  const key = part.id ?? index;
  const resolved = reg.resolve(part.type);

  // No component at all — fall through to UnknownRenderer
  if (!resolved.component) {
    return (
      <UnknownRenderer key={key} part={part} partType={part.type} />
    );
  }

  // Registry fallback renderer
  if (resolved.isFallback) {
    const Fallback: FallbackRendererComponent = resolved.component;
    return <Fallback key={key} part={part} partType={part.type} />;
  }

  // Type-specific renderer.
  // `resolved.component` is `PartRendererComponent<T>` where T = part.type,
  // meaning its `part` prop expects `ExtractPart<T>`.
  // At runtime `part` IS `ExtractPart<T>` (the registry guarantees alignment),
  // so the cast via `any` is safe and intentional — it bridges the
  // compile-time gap between the union-level `AIRenderPart` iteration type
  // and the narrowed per-component prop type.
  const Component = resolved.component;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return <Component key={key} part={part as any} />;
}

// ---------------------------------------------------------------------------
// AIRenderer
// ---------------------------------------------------------------------------

/**
 * Orchestrates the rendering of an `AIRenderPart` array.
 *
 * For each part in `parts`, `AIRenderer` resolves the appropriate renderer
 * from the registry and delegates rendering to it. It does not own any
 * visual logic itself — all appearance is controlled by the registered
 * renderer components.
 *
 * ```
 * AIRenderer
 *   └── for each part
 *         ├── registry.resolve(part.type)
 *         ├── <RegisteredRenderer part={part} />   ← type-specific
 *         ├── <FallbackRenderer part={part} />      ← registry fallback
 *         └── <UnknownRenderer partType={…} />      ← last resort
 * ```
 *
 * @example
 * ```tsx
 * <AIRenderer
 *   parts={streamingMessage.parts}
 *   className="my-chat-message"
 * />
 * ```
 */
export function AIRenderer({
  parts,
  className,
  registry: reg = defaultRegistry,
}: AIRendererProps): React.ReactElement | null {
  if (!parts || parts.length === 0) return null;

  return (
    <div className={className}>
      {parts.map((part, index) => renderPart(part, index, reg))}
    </div>
  );
}

AIRenderer.displayName = "AIRenderer";
