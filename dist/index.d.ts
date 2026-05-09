import React, { ComponentType } from 'react';

/**
 * @fileoverview Core AI message part types for parts-parser.
 *
 * All part types follow a discriminated union pattern keyed on `type`.
 * Every part shares the {@link BasePart} contract, which provides optional
 * `id` and `metadata` fields so renderers and consumers can attach arbitrary
 * context without breaking the type surface.
 *
 * To add a new part type in the future:
 *  1. Define an interface that extends {@link BasePart} with a unique `type` literal.
 *  2. Add it to the {@link AIRenderPart} union.
 *  3. Add a corresponding renderer in `src/renderers/`.
 */
/**
 * Shared fields present on every AI render part.
 *
 * @template T - The discriminant string literal type for this part.
 */
interface BasePart<T extends string> {
    /** Discriminant field used to narrow the union at runtime. */
    readonly type: T;
    /**
     * Optional stable identifier for this part.
     * Useful for React keys, diff tracking, and telemetry.
     */
    id?: string;
    /**
     * Arbitrary consumer-defined metadata.
     * Attach source references, render hints, analytics tags, etc.
     * Parts-parser itself will never read or mutate this field.
     *
     * @example
     * metadata: { sourceModel: "gpt-4o", confidence: 0.97 }
     */
    metadata?: Record<string, unknown>;
}
/**
 * A plain-text or Markdown prose block produced by the model.
 *
 * This is the most common part type. Renderers should treat the content
 * as safe Markdown unless `format` is explicitly `"plain"`.
 *
 * @example
 * ```ts
 * const part: TextPart = {
 *   type: "text",
 *   content: "Here is a **summary** of the results.",
 * };
 * ```
 */
interface TextPart extends BasePart<"text"> {
    /** The raw text or Markdown string to render. */
    content: string;
    /**
     * Rendering hint for the content format.
     * - `"markdown"` (default) — treat as Markdown.
     * - `"plain"` — render as pre-formatted plain text.
     *
     * @default "markdown"
     */
    format?: "markdown" | "plain";
}
/**
 * A fenced code block with optional language and file-name hints.
 *
 * Renderers should apply syntax highlighting when `language` is provided.
 *
 * @example
 * ```ts
 * const part: CodePart = {
 *   type: "code",
 *   language: "typescript",
 *   code: `const x: number = 42;`,
 *   filename: "example.ts",
 * };
 * ```
 */
interface CodePart extends BasePart<"code"> {
    /** The raw source code string. */
    code: string;
    /**
     * Language identifier passed to the syntax highlighter.
     * Should follow standard Prism / Shiki language keys (e.g. `"typescript"`,
     * `"python"`, `"bash"`). Omit when the language is unknown.
     */
    language?: string;
    /**
     * Optional display name shown above the code block (e.g. a file path).
     * @example "src/utils/parse.ts"
     */
    filename?: string;
    /**
     * Optional human-readable title for the code block,
     * used when `filename` is not applicable.
     * @example "Example usage"
     */
    title?: string;
}
/**
 * A single item inside a {@link KeypointsPart}.
 */
interface KeypointItem {
    /**
     * Unique identifier for this keypoint.
     * Used as a React key and for diff tracking.
     */
    id?: string;
    /** The keypoint text. May contain inline Markdown. */
    text: string;
    /**
     * Nesting depth for hierarchical keypoint lists.
     * `0` = top-level, `1` = one level indented, etc.
     *
     * @default 0
     */
    depth?: number;
    /**
     * Optional icon or emoji displayed before the keypoint text.
     * @example "✅" | "→" | "warning"
     */
    marker?: string;
}
/**
 * An ordered or unordered list of key takeaways or bullet points.
 *
 * @example
 * ```ts
 * const part: KeypointsPart = {
 *   type: "keypoints",
 *   items: [
 *     { text: "First insight" },
 *     { text: "Second insight", depth: 1 },
 *   ],
 * };
 * ```
 */
interface KeypointsPart extends BasePart<"keypoints"> {
    /** The list of keypoint items to render. */
    items: KeypointItem[];
    /**
     * Optional heading displayed above the list.
     * @example "Key Takeaways"
     */
    heading?: string;
    /**
     * Controls bullet rendering style.
     * - `"unordered"` (default) — bullet list.
     * - `"ordered"` — numbered list.
     *
     * @default "unordered"
     */
    listStyle?: "unordered" | "ordered";
}
/**
 * A recursive node in a {@link TreePart}.
 *
 * Nodes can nest arbitrarily deep. Renderers should guard against cycles
 * if the consuming application can produce circular references.
 */
interface TreeNode {
    /**
     * Unique identifier for this node.
     * Used as a React key during recursive rendering.
     */
    id?: string;
    /** Display label for the node. May contain inline Markdown. */
    label: string;
    /**
     * Optional descriptive text shown below or beside the label.
     */
    description?: string;
    /**
     * Visual icon or emoji associated with this node.
     * @example "📁" | "📄" | "⚙️"
     */
    icon?: string;
    /**
     * Whether the node starts in a collapsed state when rendered.
     * Only meaningful for nodes with children.
     *
     * @default false
     */
    collapsed?: boolean;
    /** Child nodes, enabling arbitrary tree depth. */
    children?: TreeNode[];
    /**
     * Arbitrary per-node metadata for renderer extensions.
     * Parts-parser will never read or mutate this field.
     */
    metadata?: Record<string, unknown>;
}
/**
 * A hierarchical tree structure (e.g. a file tree, concept map, outline).
 *
 * @example
 * ```ts
 * const part: TreePart = {
 *   type: "tree",
 *   root: {
 *     label: "project/",
 *     icon: "📁",
 *     children: [
 *       { label: "src/", icon: "📁", children: [{ label: "index.ts", icon: "📄" }] },
 *       { label: "package.json", icon: "📄" },
 *     ],
 *   },
 * };
 * ```
 */
interface TreePart extends BasePart<"tree"> {
    /** The root node of the tree. */
    root: TreeNode;
    /**
     * Optional heading displayed above the tree.
     * @example "Project Structure"
     */
    heading?: string;
    /**
     * Visual style variant for rendering the tree.
     * - `"directory"` (default) — file-system style with indent lines.
     * - `"outline"` — collapsed outline / table-of-contents style.
     * - `"mindmap"` — flat radial-style labels (renderer-dependent).
     *
     * @default "directory"
     */
    variant?: "directory" | "outline" | "mindmap";
}
/**
 * Discriminated union of every part type that parts-parser can render.
 *
 * Narrow to a concrete type using a `switch` on `part.type`:
 *
 * ```ts
 * function render(part: AIRenderPart) {
 *   switch (part.type) {
 *     case "text":      return <TextRenderer part={part} />;
 *     case "code":      return <CodeRenderer part={part} />;
 *     case "keypoints": return <KeypointsRenderer part={part} />;
 *     case "tree":      return <TreeRenderer part={part} />;
 *     default: {
 *       // TypeScript exhaustiveness check — will error if a new part
 *       // is added to the union but not handled here.
 *       const _exhaustive: never = part;
 *       return null;
 *     }
 *   }
 * }
 * ```
 */
type AIRenderPart = TextPart | CodePart | KeypointsPart | TreePart;
/**
 * Extracts the concrete part interface for a given `type` literal.
 *
 * @example
 * type T = ExtractPart<"code">; // → CodePart
 */
type ExtractPart<T extends AIRenderPart["type"]> = Extract<AIRenderPart, {
    type: T;
}>;
/**
 * All valid `type` discriminant strings across the union.
 * Useful for building type-safe registries and switch-case exhaustiveness.
 */
type AIRenderPartType = AIRenderPart["type"];

/**
 * @fileoverview Renderer registry system for parts-parser.
 *
 * The registry is the bridge between part data and React components.
 * It maintains a type-safe map of `AIRenderPartType → React component` and
 * guarantees that every registered component receives exactly the right part
 * shape — no casting required at the call site.
 *
 * ## Quick start
 * ```ts
 * import { registry } from "./RendererRegistry";
 *
 * // Register a renderer
 * registry.register("code", CodeRenderer);
 *
 * // Retrieve and render
 * const Renderer = registry.get("code");
 * if (Renderer) return <Renderer part={codePart} />;
 * ```
 *
 * ## Plugin ecosystem
 * Plugins bundle one or more renderers and are applied atomically:
 * ```ts
 * registry.use(myPlugin);
 * ```
 *
 * ## Override protection
 * By default, `register` throws if a renderer is already registered.
 * Pass `{ override: true }` to replace it intentionally.
 */

/**
 * Props passed to every renderer component.
 *
 * @template T - The discriminant type literal (e.g. `"code"`).
 *
 * TypeScript infers the exact part shape from `T`, so a renderer registered
 * for `"code"` will receive `CodePart`, never a wider union type.
 */
interface RendererProps<T extends AIRenderPartType> {
    /** The concrete part data to render, narrowed to the registered type. */
    part: ExtractPart<T>;
}
/**
 * A React component capable of rendering a specific part type `T`.
 *
 * @template T - The discriminant type literal this renderer handles.
 */
type PartRendererComponent<T extends AIRenderPartType> = ComponentType<RendererProps<T>>;
/**
 * Props for the fallback renderer.
 * Receives the full union since the type is unknown at registration time.
 */
interface FallbackRendererProps {
    /** The unrecognised part that no registered renderer could handle. */
    part: AIRenderPart;
    /**
     * The `type` string that was looked up.
     * May differ from `part.type` if the registry is used with unknown strings.
     */
    partType: string;
}
/** A React component rendered when no registered renderer matches a part type. */
type FallbackRendererComponent = ComponentType<FallbackRendererProps>;
/**
 * Internal mapped type that stores a correctly typed renderer component for
 * each registered `AIRenderPartType`.
 *
 * Partial because not every part type needs to be registered upfront.
 */
type RendererMap = {
    [K in AIRenderPartType]?: PartRendererComponent<K>;
};
/**
 * A plugin bundles one or more renderer registrations.
 *
 * Plugins are the recommended distribution format for third-party renderers.
 * They are applied atomically: if any registration inside a plugin throws,
 * the plugin is considered failed (already-applied registrations are NOT
 * rolled back — design your plugins to be idempotent when `override: true`).
 *
 * @example
 * ```ts
 * export const myPlugin: RendererPlugin = {
 *   name: "my-plugin",
 *   version: "1.0.0",
 *   renderers: {
 *     code: MyCodeRenderer,
 *     text: MyTextRenderer,
 *   },
 * };
 * ```
 */
interface RendererPlugin {
    /** Human-readable plugin name, used in error messages and logging. */
    name: string;
    /** Semver string for the plugin version. */
    version?: string;
    /**
     * Map of part types to renderer components supplied by this plugin.
     * Uses the same mapped type as the internal registry for full type safety.
     */
    renderers: Partial<RendererMap>;
    /**
     * Called once after all renderers in this plugin have been registered.
     * Use for side-effects like registering CSS, initialising syntax
     * highlighters, etc.
     */
    onInstall?: (registry: RendererRegistryInstance) => void;
}
/**
 * Options accepted by {@link RendererRegistryInstance.register}.
 */
interface RegisterOptions {
    /**
     * When `true`, silently replaces any existing renderer for the given type.
     * When `false` (default), throws a {@link RendererRegistryError} if a
     * renderer is already registered.
     *
     * @default false
     */
    override?: boolean;
}
/**
 * Thrown by the registry when a contract is violated.
 *
 * @example
 * ```ts
 * try {
 *   registry.register("code", CodeRenderer);
 *   registry.register("code", AnotherCodeRenderer); // throws
 * } catch (e) {
 *   if (e instanceof RendererRegistryError) { ... }
 * }
 * ```
 */
declare class RendererRegistryError extends Error {
    constructor(message: string);
}
/**
 * A read-only description of the registry's current state.
 * Useful for debugging, testing, and introspection tooling.
 */
interface RegistrySnapshot {
    /** All currently registered part type keys. */
    registeredTypes: AIRenderPartType[];
    /** Whether a fallback renderer is currently set. */
    hasFallback: boolean;
    /** Names of all plugins that have been applied, in order. */
    appliedPlugins: string[];
}
/**
 * Type-safe registry that maps AI part types to their React renderer components.
 *
 * ### Design principles
 * - **Type inference**: `get("code")` returns `PartRendererComponent<"code">`,
 *   not a generic component — no downstream casting needed.
 * - **Override protection**: double-registration throws by default, preventing
 *   silent renderer replacement in production bundles.
 * - **Plugin-first extensibility**: third-party renderers ship as
 *   {@link RendererPlugin} objects and are applied atomically.
 * - **Fallback safety**: an optional fallback renderer handles unknown or
 *   future part types gracefully.
 *
 * ### Instance vs singleton
 * Create isolated registry instances for testing or multi-tenant scenarios.
 * The library ships a pre-built singleton ({@link registry}) for convenience.
 */
declare class RendererRegistryInstance {
    #private;
    constructor();
    /**
     * Registers a renderer component for a specific part type.
     *
     * @param type    - The part `type` discriminant string.
     * @param component - The React component that will render this part type.
     * @param options - Optional registration settings.
     *
     * @throws {RendererRegistryError} If a renderer is already registered for
     *   `type` and `options.override` is not `true`.
     *
     * @example
     * ```ts
     * registry.register("code", CodeRenderer);
     * registry.register("code", BetterCodeRenderer, { override: true });
     * ```
     */
    register<T extends AIRenderPartType>(type: T, component: PartRendererComponent<T>, options?: RegisterOptions): this;
    /**
     * Removes the renderer registered for `type`, if any.
     * No-op if no renderer was registered.
     *
     * @example
     * ```ts
     * registry.unregister("code");
     * ```
     */
    unregister(type: AIRenderPartType): this;
    /**
     * Retrieves the renderer component for the given part type.
     *
     * The return type is narrowed to `PartRendererComponent<T>`, so the
     * component's `part` prop is typed as `ExtractPart<T>` — no casting
     * needed at the call site.
     *
     * Returns `undefined` if no renderer is registered for `type`.
     *
     * @example
     * ```ts
     * const CodeRenderer = registry.get("code");
     * if (CodeRenderer) return <CodeRenderer part={codePart} />;
     * ```
     */
    get<T extends AIRenderPartType>(type: T): PartRendererComponent<T> | undefined;
    /**
     * Returns `true` if a renderer is currently registered for `type`.
     *
     * @example
     * ```ts
     * if (!registry.has("tree")) console.warn("No tree renderer installed");
     * ```
     */
    has(type: AIRenderPartType): boolean;
    /**
     * Resolves the best available renderer for a given part type.
     *
     * Resolution order:
     * 1. Registered renderer for `type`.
     * 2. Fallback renderer (if set).
     * 3. `undefined`.
     *
     * This is the method the main `<AIRenderer>` component should call
     * internally to avoid separate fallback-lookup logic.
     *
     * @example
     * ```ts
     * const { component, isFallback } = registry.resolve("unknown-type");
     * ```
     */
    resolve<T extends AIRenderPartType>(type: T): {
        component: PartRendererComponent<T>;
        isFallback: false;
    } | {
        component: FallbackRendererComponent;
        isFallback: true;
    } | {
        component: undefined;
        isFallback: false;
    };
    /**
     * Sets the fallback renderer used when no type-specific renderer is found.
     *
     * The fallback receives the full {@link AIRenderPart} union, so it should
     * handle unknown shapes gracefully (e.g. render nothing, show a warning).
     *
     * @example
     * ```ts
     * registry.setFallback(({ part, partType }) => (
     *   <div>Unknown part type: {partType}</div>
     * ));
     * ```
     */
    setFallback(component: FallbackRendererComponent): this;
    /**
     * Removes the current fallback renderer.
     */
    clearFallback(): this;
    /**
     * Returns the currently registered fallback renderer, or `null`.
     */
    getFallback(): FallbackRendererComponent | null;
    /**
     * Applies a plugin, registering all of its renderer components.
     *
     * Each renderer in `plugin.renderers` is registered with `override: false`
     * unless you pre-clear the relevant types. Use `plugin.onInstall` for
     * post-registration side effects.
     *
     * @throws {RendererRegistryError} If the plugin attempts to register a
     *   type that is already occupied (propagated from {@link register}).
     *
     * @example
     * ```ts
     * import { syntaxHighlightPlugin } from "parts-parser-shiki";
     * registry.use(syntaxHighlightPlugin);
     * ```
     */
    use(plugin: RendererPlugin, options?: RegisterOptions): this;
    /**
     * Returns a read-only snapshot of the registry's current state.
     * Intended for debugging, testing assertions, and dev-tools integration.
     *
     * @example
     * ```ts
     * const snap = registry.snapshot();
     * console.log(snap.registeredTypes); // ["text", "code"]
     * ```
     */
    snapshot(): RegistrySnapshot;
    /**
     * Removes all registered renderers, the fallback, and plugin records.
     * Primarily useful for test isolation.
     *
     * @example
     * ```ts
     * afterEach(() => registry.clear());
     * ```
     */
    clear(): this;
}
/**
 * The default global registry instance.
 *
 * Import this in your application to register and retrieve renderers without
 * managing a registry instance manually:
 *
 * ```ts
 * import { registry } from "parts-parser";
 *
 * registry.register("text", TextRenderer);
 * registry.register("code", CodeRenderer);
 * ```
 *
 * For isolated environments (testing, SSR sandboxes), create a fresh
 * instance with `new RendererRegistryInstance()` instead.
 */
declare const registry: RendererRegistryInstance;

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
declare const UnknownRenderer: FallbackRendererComponent;
/**
 * Props for {@link AIRenderer}.
 */
interface AIRendererProps {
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
declare function AIRenderer({ parts, className, registry: reg, }: AIRendererProps): React.ReactElement | null;
declare namespace AIRenderer {
    var displayName: string;
}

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
declare function TextRenderer({ part, }: RendererProps<"text">): React.ReactElement;
declare namespace TextRenderer {
    var displayName: string;
}

/**
 * @fileoverview CodeRenderer — renders a `CodePart` as a syntax-highlighted
 * code block with an optional header (filename / title / language) and a
 * copy-to-clipboard button.
 *
 * Importing this module registers the renderer with the default registry as
 * a side effect, so `AIRenderer` will pick it up automatically.
 */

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
declare function CodeRenderer({ part, }: RendererProps<"code">): React.ReactElement;
declare namespace CodeRenderer {
    var displayName: string;
}

/**
 * @fileoverview KeypointsRenderer — renders a `KeypointsPart` as a clean,
 * AI-style bullet or numbered list with optional heading, depth indentation,
 * and per-item custom markers.
 *
 * Importing this module registers the renderer with the default registry as
 * a side effect, so `AIRenderer` will pick it up automatically.
 */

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
declare function KeypointsRenderer({ part, }: RendererProps<"keypoints">): React.ReactElement;
declare namespace KeypointsRenderer {
    var displayName: string;
}

/**
 * @fileoverview Renderers barrel.
 *
 * Importing this file triggers all default renderer self-registrations.
 * Alternatively, call `registerDefaultRenderers()` explicitly — it is a
 * no-op if both renderers are already registered.
 *
 * Individual renderer files can also be imported directly to register only
 * specific types (useful for tree-shaking in custom setups).
 */

/**
 * Ensures all default renderers are registered with the global registry.
 *
 * Safe to call multiple times — subsequent calls are silently ignored
 * because each renderer only self-registers once at module-evaluation time.
 *
 * ```ts
 * import { registerDefaultRenderers } from "parts-parser";
 *
 * registerDefaultRenderers();
 *
 * function App() {
 *   return <AIRenderer parts={parts} />;
 * }
 * ```
 */
declare function registerDefaultRenderers(): void;

export { type AIRenderPart, type AIRenderPartType, AIRenderer, type AIRendererProps, type BasePart, type CodePart, CodeRenderer, type ExtractPart, type FallbackRendererComponent, type FallbackRendererProps, type KeypointItem, type KeypointsPart, KeypointsRenderer, type PartRendererComponent, type RegisterOptions, type RegistrySnapshot, type RendererPlugin, type RendererProps, RendererRegistryError, RendererRegistryInstance, type TextPart, TextRenderer, type TreeNode, type TreePart, UnknownRenderer, registerDefaultRenderers, registry };
