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

// ---------------------------------------------------------------------------
// Base contract
// ---------------------------------------------------------------------------

/**
 * Shared fields present on every AI render part.
 *
 * @template T - The discriminant string literal type for this part.
 */
export interface BasePart<T extends string> {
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

// ---------------------------------------------------------------------------
// TextPart
// ---------------------------------------------------------------------------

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
export interface TextPart extends BasePart<"text"> {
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

// ---------------------------------------------------------------------------
// CodePart
// ---------------------------------------------------------------------------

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
export interface CodePart extends BasePart<"code"> {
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

// ---------------------------------------------------------------------------
// KeypointsPart
// ---------------------------------------------------------------------------

/**
 * A single item inside a {@link KeypointsPart}.
 */
export interface KeypointItem {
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
export interface KeypointsPart extends BasePart<"keypoints"> {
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

// ---------------------------------------------------------------------------
// TreePart
// ---------------------------------------------------------------------------

/**
 * A recursive node in a {@link TreePart}.
 *
 * Nodes can nest arbitrarily deep. Renderers should guard against cycles
 * if the consuming application can produce circular references.
 */
export interface TreeNode {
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
export interface TreePart extends BasePart<"tree"> {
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

// ---------------------------------------------------------------------------
// Union type
// ---------------------------------------------------------------------------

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
export type AIRenderPart =
  | TextPart
  | CodePart
  | KeypointsPart
  | TreePart;

// ---------------------------------------------------------------------------
// Utility types
// ---------------------------------------------------------------------------

/**
 * Extracts the concrete part interface for a given `type` literal.
 *
 * @example
 * type T = ExtractPart<"code">; // → CodePart
 */
export type ExtractPart<T extends AIRenderPart["type"]> = Extract<
  AIRenderPart,
  { type: T }
>;

/**
 * All valid `type` discriminant strings across the union.
 * Useful for building type-safe registries and switch-case exhaustiveness.
 */
export type AIRenderPartType = AIRenderPart["type"];
