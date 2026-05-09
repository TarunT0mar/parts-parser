# parts-parser

A React component library that renders [Vercel AI SDK](https://sdk.vercel.ai) message parts as beautiful, styled HTML — with a single component tag.

```tsx
<AIRenderer parts={message.parts} />
```

Instead of writing a `switch` statement and a custom component for every part type, drop in `<AIRenderer>` and get polished output immediately.

---

## Features

- **Single tag** — pass any `parts` array, get fully rendered output
- **Built-in renderers** for `text`, `code`, and `keypoints` parts
- **Syntax highlighting** via `react-syntax-highlighter` (Prism)
- **Markdown rendering** via `react-markdown`
- **Copy-to-clipboard** button on every code block
- **Extensible** — register your own renderers, override defaults, or ship a plugin
- **Typed end-to-end** — every renderer receives the exact part shape it handles, no casting

---

## Installation

```bash
npm install parts-parser
# or
bun add parts-parser
# or
pnpm add parts-parser
```

> **Peer dependencies:** React 18 or 19 must already be installed in your project.

---

## Quick start

```tsx
import { AIRenderer, registerDefaultRenderers } from "parts-parser";

// Register built-in renderers once — call this at your app entry point
registerDefaultRenderers();

export function ChatMessage({ parts }) {
  return <AIRenderer parts={parts} />;
}
```

### With Vercel AI SDK `useChat`

```tsx
import { useChat } from "ai/react";
import { AIRenderer, registerDefaultRenderers } from "parts-parser";

registerDefaultRenderers();

export function Chat() {
  const { messages, input, handleSubmit, handleInputChange } = useChat();

  return (
    <div>
      {messages.map((message) => (
        <div key={message.id}>
          <AIRenderer parts={message.parts ?? []} />
        </div>
      ))}

      <form onSubmit={handleSubmit}>
        <input value={input} onChange={handleInputChange} />
        <button type="submit">Send</button>
      </form>
    </div>
  );
}
```

---

## Part types

Every part shares a common base shape:

```ts
{
  type: string;       // discriminant — determines which renderer is used
  id?: string;        // stable key for React and diff tracking
  metadata?: Record<string, unknown>; // pass-through for your own data
}
```

### `TextPart`

Prose or Markdown content. Headings, lists, inline code, fenced code blocks, blockquotes, and tables are all rendered.

```ts
{
  type: "text";
  content: string;
  format?: "markdown" | "plain"; // default: "markdown"
}
```

```tsx
const part: TextPart = {
  type: "text",
  content: "## Hello\n\nThis is **bold** and `inline code`.",
};
```

### `CodePart`

A syntax-highlighted code block with an optional header and copy button.

```ts
{
  type: "code";
  code: string;
  language?: string;   // e.g. "typescript", "python", "bash"
  filename?: string;   // shown in the header, e.g. "src/index.ts"
  title?: string;      // alternative label when filename is not applicable
}
```

```tsx
const part: CodePart = {
  type: "code",
  language: "typescript",
  filename: "src/utils/debounce.ts",
  code: `export function debounce(fn, delay) { ... }`,
};
```

### `KeypointsPart`

A clean bullet or numbered list — ideal for summaries, takeaways, and step-by-step content.

```ts
{
  type: "keypoints";
  items: KeypointItem[];
  heading?: string;
  listStyle?: "unordered" | "ordered"; // default: "unordered"
}

interface KeypointItem {
  text: string;
  id?: string;
  depth?: number;   // indentation level, 0 = top-level
  marker?: string;  // custom bullet/icon, e.g. "✅", "→", "⚠️"
}
```

```tsx
const part: KeypointsPart = {
  type: "keypoints",
  heading: "Key takeaways",
  listStyle: "unordered",
  items: [
    { text: "TypeScript catches errors at compile time" },
    { text: "Zero runtime overhead — types are erased after build" },
    { marker: "✅", text: "Works with all major frameworks" },
    { text: "Gradual adoption — add types incrementally", depth: 1 },
  ],
};
```

### `TreePart`

A hierarchical tree structure — useful for file trees, outlines, or concept maps.

```ts
{
  type: "tree";
  root: TreeNode;
  heading?: string;
  variant?: "directory" | "outline" | "mindmap"; // default: "directory"
}

interface TreeNode {
  label: string;
  id?: string;
  description?: string;
  icon?: string;
  collapsed?: boolean;
  children?: TreeNode[];
}
```

> **Note:** A `TreeRenderer` is not included in `registerDefaultRenderers()` yet — it is planned for a future release. You can build and register your own (see below).

---

## API reference

### `<AIRenderer>`

The main component. Iterates over `parts` and delegates each one to its registered renderer.

```tsx
<AIRenderer
  parts={parts}          // AIRenderPart[]  — required
  className="my-chat"    // string          — optional, applied to the wrapper div
  registry={myRegistry}  // custom registry — optional, defaults to global singleton
/>
```

### `registerDefaultRenderers()`

Registers the built-in `TextRenderer`, `CodeRenderer`, and `KeypointsRenderer` with the global registry. Call once at your app's entry point.

```ts
import { registerDefaultRenderers } from "parts-parser";
registerDefaultRenderers();
```

### `registry`

The global `RendererRegistryInstance` singleton. Use it to register custom renderers, override defaults, or set a fallback.

```ts
import { registry } from "parts-parser";

registry.register("code", MyCodeRenderer);           // register
registry.register("code", Better, { override: true }); // override
registry.unregister("code");                          // remove
registry.has("code");                                  // → boolean
registry.setFallback(MyFallbackRenderer);             // fallback for unknown types
```

### `RendererRegistryInstance`

Use this to create an isolated registry — useful for testing or multi-tenant apps.

```ts
import { RendererRegistryInstance } from "parts-parser";

const testRegistry = new RendererRegistryInstance();
testRegistry.register("text", MockTextRenderer);

render(<AIRenderer parts={parts} registry={testRegistry} />);
```

---

## Custom renderers

Every renderer is a standard React component that receives a `part` prop typed to the exact part shape:

```tsx
import { registry } from "parts-parser";
import type { RendererProps } from "parts-parser";

// part is typed as CodePart — no casting needed
function MyCodeRenderer({ part }: RendererProps<"code">) {
  return (
    <div className="my-code-block">
      {part.filename && <p>{part.filename}</p>}
      <pre><code>{part.code}</code></pre>
    </div>
  );
}

// Override the built-in CodeRenderer
registry.register("code", MyCodeRenderer, { override: true });
```

### Custom part types

You can extend the library to support your own part types:

**1. Declare your part type** (e.g. in a `.d.ts` or shared types file):

```ts
// Augment the parts-parser module to add your type to the union
import "parts-parser";

declare module "parts-parser" {
  interface CustomParts {
    chart: {
      type: "chart";
      data: number[];
      label: string;
    };
  }
}
```

> Full custom type extension support is coming in a future release. For now, use the `metadata` field on any existing part to carry extra data to your renderer.

---

## Plugin system

Bundle multiple renderer registrations into a reusable plugin:

```ts
import type { RendererPlugin } from "parts-parser";
import { registry } from "parts-parser";

const myPlugin: RendererPlugin = {
  name: "my-renderers",
  version: "1.0.0",
  renderers: {
    text: MyTextRenderer,
    code: MyCodeRenderer,
  },
  onInstall(registry) {
    console.log("Plugin installed:", registry.snapshot());
  },
};

registry.use(myPlugin);
// or override existing renderers:
registry.use(myPlugin, { override: true });
```

---

## Fallback renderer

When a part type has no registered renderer, `parts-parser` logs a warning in development and renders nothing. You can provide your own fallback:

```tsx
import { registry } from "parts-parser";

registry.setFallback(({ part, partType }) => (
  <div style={{ color: "red" }}>
    Unknown part type: {partType}
  </div>
));
```

---

## TypeScript utilities

```ts
import type { AIRenderPart, AIRenderPartType, ExtractPart } from "parts-parser";

// All valid type strings: "text" | "code" | "keypoints" | "tree"
type AllTypes = AIRenderPartType;

// Extract a specific part interface by its type string
type T = ExtractPart<"code">; // → CodePart
```

---

## Introspection

```ts
import { registry } from "parts-parser";

const snap = registry.snapshot();
// {
//   registeredTypes: ["text", "code", "keypoints"],
//   hasFallback: false,
//   appliedPlugins: []
// }
```

---

## Roadmap

- `TreeRenderer` — directory / outline / mindmap tree visualisation
- Dark / light theme tokens
- Animation support for streaming parts
- Custom CSS class hooks on every rendered element
- `useAIRenderer` hook for headless usage

---

## Contributing

Issues and PRs are welcome at [github.com/TarunT0mar/parts-parser](https://github.com/TarunT0mar/parts-parser).

---

## License

MIT © [Tarun Tomar](https://github.com/TarunT0mar)
