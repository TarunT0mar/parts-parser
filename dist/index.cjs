'use strict';

var jsxRuntime = require('react/jsx-runtime');
var Markdown = require('react-markdown');
var reactSyntaxHighlighter = require('react-syntax-highlighter');
var prism = require('react-syntax-highlighter/dist/esm/styles/prism');
var react = require('react');

function _interopDefault (e) { return e && e.__esModule ? e : { default: e }; }

var Markdown__default = /*#__PURE__*/_interopDefault(Markdown);

var __typeError = (msg) => {
  throw TypeError(msg);
};
var __accessCheck = (obj, member, msg) => member.has(obj) || __typeError("Cannot " + msg);
var __privateGet = (obj, member, getter) => (__accessCheck(obj, member, "read from private field"), getter ? getter.call(obj) : member.get(obj));
var __privateAdd = (obj, member, value) => member.has(obj) ? __typeError("Cannot add the same private member more than once") : member instanceof WeakSet ? member.add(obj) : member.set(obj, value);
var __privateSet = (obj, member, value, setter) => (__accessCheck(obj, member, "write to private field"), member.set(obj, value), value);

// src/core/RendererRegistry.ts
var RendererRegistryError = class extends Error {
  constructor(message) {
    super(`[RendererRegistry] ${message}`);
    this.name = "RendererRegistryError";
  }
};
var _renderers, _fallback, _appliedPlugins;
var RendererRegistryInstance = class {
  constructor() {
    /** Internal map — access via the typed façade methods only. */
    __privateAdd(this, _renderers);
    /** Optional renderer used when no registered component matches a type. */
    __privateAdd(this, _fallback, null);
    /** Tracks applied plugin names in insertion order. */
    __privateAdd(this, _appliedPlugins, []);
    __privateSet(this, _renderers, /* @__PURE__ */ new Map());
  }
  // -------------------------------------------------------------------------
  // Registration
  // -------------------------------------------------------------------------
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
  register(type, component, options = {}) {
    if (__privateGet(this, _renderers).has(type) && !options.override) {
      throw new RendererRegistryError(
        `A renderer for "${type}" is already registered. Pass { override: true } to replace it intentionally.`
      );
    }
    __privateGet(this, _renderers).set(
      type,
      component
    );
    return this;
  }
  /**
   * Removes the renderer registered for `type`, if any.
   * No-op if no renderer was registered.
   *
   * @example
   * ```ts
   * registry.unregister("code");
   * ```
   */
  unregister(type) {
    __privateGet(this, _renderers).delete(type);
    return this;
  }
  // -------------------------------------------------------------------------
  // Retrieval
  // -------------------------------------------------------------------------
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
  get(type) {
    return __privateGet(this, _renderers).get(type);
  }
  /**
   * Returns `true` if a renderer is currently registered for `type`.
   *
   * @example
   * ```ts
   * if (!registry.has("tree")) console.warn("No tree renderer installed");
   * ```
   */
  has(type) {
    return __privateGet(this, _renderers).has(type);
  }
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
  resolve(type) {
    const specific = this.get(type);
    if (specific) return { component: specific, isFallback: false };
    if (__privateGet(this, _fallback)) return { component: __privateGet(this, _fallback), isFallback: true };
    return { component: void 0, isFallback: false };
  }
  // -------------------------------------------------------------------------
  // Fallback renderer
  // -------------------------------------------------------------------------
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
  setFallback(component) {
    __privateSet(this, _fallback, component);
    return this;
  }
  /**
   * Removes the current fallback renderer.
   */
  clearFallback() {
    __privateSet(this, _fallback, null);
    return this;
  }
  /**
   * Returns the currently registered fallback renderer, or `null`.
   */
  getFallback() {
    return __privateGet(this, _fallback);
  }
  // -------------------------------------------------------------------------
  // Plugin system
  // -------------------------------------------------------------------------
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
  use(plugin, options = {}) {
    const entries = Object.entries(plugin.renderers);
    for (const [type, component] of entries) {
      if (component) {
        this.register(type, component, options);
      }
    }
    __privateGet(this, _appliedPlugins).push(plugin.name);
    plugin.onInstall?.(this);
    return this;
  }
  // -------------------------------------------------------------------------
  // Introspection
  // -------------------------------------------------------------------------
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
  snapshot() {
    return {
      registeredTypes: [...__privateGet(this, _renderers).keys()],
      hasFallback: __privateGet(this, _fallback) !== null,
      appliedPlugins: [...__privateGet(this, _appliedPlugins)]
    };
  }
  /**
   * Removes all registered renderers, the fallback, and plugin records.
   * Primarily useful for test isolation.
   *
   * @example
   * ```ts
   * afterEach(() => registry.clear());
   * ```
   */
  clear() {
    __privateGet(this, _renderers).clear();
    __privateSet(this, _fallback, null);
    __privateGet(this, _appliedPlugins).length = 0;
    return this;
  }
};
_renderers = new WeakMap();
_fallback = new WeakMap();
_appliedPlugins = new WeakMap();
var registry = new RendererRegistryInstance();
var UnknownRenderer = ({
  partType
}) => {
  if (process.env.NODE_ENV !== "production") {
    console.warn(
      `[parts-parser] No renderer registered for part type "${partType}". Register one with registry.register("${partType}", YourComponent) or set a fallback with registry.setFallback(FallbackComponent).`
    );
  }
  return null;
};
UnknownRenderer.displayName = "UnknownRenderer";
function renderPart(part, index, reg) {
  const key = part.id ?? index;
  const resolved = reg.resolve(part.type);
  if (!resolved.component) {
    return /* @__PURE__ */ jsxRuntime.jsx(UnknownRenderer, { part, partType: part.type }, key);
  }
  if (resolved.isFallback) {
    const Fallback = resolved.component;
    return /* @__PURE__ */ jsxRuntime.jsx(Fallback, { part, partType: part.type }, key);
  }
  const Component = resolved.component;
  return /* @__PURE__ */ jsxRuntime.jsx(Component, { part }, key);
}
function AIRenderer({
  parts,
  className,
  registry: reg = registry
}) {
  if (!parts || parts.length === 0) return null;
  return /* @__PURE__ */ jsxRuntime.jsx("div", { className, children: parts.map((part, index) => renderPart(part, index, reg)) });
}
AIRenderer.displayName = "AIRenderer";
function MarkdownPre({
  children
}) {
  return /* @__PURE__ */ jsxRuntime.jsx(jsxRuntime.Fragment, { children });
}
function MarkdownCode({
  children,
  className
}) {
  const language = /language-(\w+)/.exec(className ?? "")?.[1];
  if (language) {
    return /* @__PURE__ */ jsxRuntime.jsx(
      reactSyntaxHighlighter.Prism,
      {
        language,
        style: prism.oneDark,
        PreTag: "div",
        customStyle: fencedBlockStyle,
        codeTagProps: { style: codeTagStyle },
        children: String(children).replace(/\n$/, "")
      }
    );
  }
  return /* @__PURE__ */ jsxRuntime.jsx("code", { style: inlineCodeStyle, children });
}
var markdownComponents = {
  pre: MarkdownPre,
  code: MarkdownCode
};
function TextRenderer({
  part
}) {
  if (part.format === "plain") {
    return /* @__PURE__ */ jsxRuntime.jsx("pre", { style: plainStyle, children: part.content });
  }
  return /* @__PURE__ */ jsxRuntime.jsx(Markdown__default.default, { components: markdownComponents, children: part.content });
}
TextRenderer.displayName = "TextRenderer";
var plainStyle = {
  fontFamily: '"Fira Code", "Cascadia Code", ui-monospace, SFMono-Regular, Menlo, monospace',
  fontSize: "0.875rem",
  overflowX: "auto",
  whiteSpace: "pre-wrap",
  wordBreak: "break-word"
};
var inlineCodeStyle = {
  fontFamily: '"Fira Code", "Cascadia Code", ui-monospace, SFMono-Regular, Menlo, monospace',
  fontSize: "0.85em",
  padding: "0.1em 0.35em",
  borderRadius: "0.2em",
  background: "rgba(0,0,0,0.06)"
};
var fencedBlockStyle = {
  margin: "0.75em 0",
  borderRadius: "0.5rem",
  fontSize: "0.875rem",
  overflowX: "auto"
};
var codeTagStyle = {
  fontFamily: '"Fira Code", "Cascadia Code", ui-monospace, SFMono-Regular, Menlo, monospace'
};
registry.register("text", TextRenderer);
function CopyButton({ code }) {
  const [copied, setCopied] = react.useState(false);
  const handleCopy = react.useCallback(async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2e3);
    } catch {
    }
  }, [code]);
  return /* @__PURE__ */ jsxRuntime.jsx(
    "button",
    {
      onClick: handleCopy,
      "aria-label": copied ? "Copied to clipboard" : "Copy code to clipboard",
      style: copyButtonStyle,
      children: copied ? "Copied!" : "Copy"
    }
  );
}
function CodeHeader({ label, code }) {
  return /* @__PURE__ */ jsxRuntime.jsxs("div", { style: headerStyle, children: [
    /* @__PURE__ */ jsxRuntime.jsx("span", { style: labelStyle, children: label ?? "" }),
    /* @__PURE__ */ jsxRuntime.jsx(CopyButton, { code })
  ] });
}
function CodeRenderer({
  part
}) {
  const headerLabel = part.filename ?? part.title ?? part.language;
  return /* @__PURE__ */ jsxRuntime.jsxs("div", { style: wrapperStyle, children: [
    /* @__PURE__ */ jsxRuntime.jsx(CodeHeader, { label: headerLabel, code: part.code }),
    /* @__PURE__ */ jsxRuntime.jsx(
      reactSyntaxHighlighter.Prism,
      {
        language: part.language ?? "text",
        style: prism.oneDark,
        PreTag: "div",
        customStyle: highlighterStyle,
        codeTagProps: { style: codeTagStyle2 },
        children: part.code
      }
    )
  ] });
}
CodeRenderer.displayName = "CodeRenderer";
var wrapperStyle = {
  borderRadius: "0.5rem",
  overflow: "hidden",
  maxWidth: "100%"
};
var headerStyle = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  padding: "0.375rem 0.75rem",
  background: "#282c34",
  borderBottom: "1px solid rgba(255,255,255,0.08)"
};
var labelStyle = {
  fontSize: "0.75rem",
  fontFamily: "monospace",
  color: "rgba(255,255,255,0.55)",
  letterSpacing: "0.02em"
};
var copyButtonStyle = {
  background: "transparent",
  border: "1px solid rgba(255,255,255,0.2)",
  borderRadius: "0.25rem",
  color: "rgba(255,255,255,0.7)",
  cursor: "pointer",
  fontSize: "0.7rem",
  fontFamily: "inherit",
  padding: "0.15rem 0.5rem",
  lineHeight: 1.5,
  transition: "border-color 0.15s, color 0.15s"
};
var highlighterStyle = {
  margin: 0,
  borderRadius: 0,
  overflowX: "auto",
  fontSize: "0.875rem"
};
var codeTagStyle2 = {
  fontFamily: '"Fira Code", "Cascadia Code", ui-monospace, SFMono-Regular, Menlo, monospace'
};
registry.register("code", CodeRenderer);
var DEPTH_INDENT_REM = 1.5;
var DEFAULT_BULLET = "\u2022";
var NESTED_BULLET = "\u25E6";
function OrderedItem({ item, index }) {
  const depth = item.depth ?? 0;
  return /* @__PURE__ */ jsxRuntime.jsxs(
    "li",
    {
      style: {
        ...itemBaseStyle,
        paddingLeft: `${depth * DEPTH_INDENT_REM}rem`
      },
      children: [
        /* @__PURE__ */ jsxRuntime.jsx("span", { style: numberBadgeStyle, "aria-hidden": "true", children: item.marker ?? index }),
        /* @__PURE__ */ jsxRuntime.jsx("span", { style: itemTextStyle, children: item.text })
      ]
    }
  );
}
function UnorderedItem({ item }) {
  const depth = item.depth ?? 0;
  const bullet = item.marker ?? (depth === 0 ? DEFAULT_BULLET : NESTED_BULLET);
  const isRichMarker = [...bullet].length > 1 || bullet.charCodeAt(0) > 127;
  return /* @__PURE__ */ jsxRuntime.jsxs(
    "li",
    {
      style: {
        ...itemBaseStyle,
        paddingLeft: `${depth * DEPTH_INDENT_REM}rem`
      },
      children: [
        /* @__PURE__ */ jsxRuntime.jsx(
          "span",
          {
            style: {
              ...bulletStyle,
              ...isRichMarker ? richMarkerStyle : {},
              // Nested bullets are slightly smaller and muted
              ...depth > 0 && !item.marker ? nestedBulletStyle : {}
            },
            "aria-hidden": "true",
            children: bullet
          }
        ),
        /* @__PURE__ */ jsxRuntime.jsx("span", { style: itemTextStyle, children: item.text })
      ]
    }
  );
}
function KeypointsRenderer({
  part
}) {
  const isOrdered = part.listStyle === "ordered";
  return /* @__PURE__ */ jsxRuntime.jsxs("div", { style: wrapperStyle2, children: [
    part.heading && /* @__PURE__ */ jsxRuntime.jsx("p", { style: headingStyle, children: part.heading }),
    isOrdered ? /* @__PURE__ */ jsxRuntime.jsx("ol", { style: listStyle, children: part.items.map((item, i) => /* @__PURE__ */ jsxRuntime.jsx(
      OrderedItem,
      {
        item,
        index: i + 1
      },
      item.id ?? i
    )) }) : /* @__PURE__ */ jsxRuntime.jsx("ul", { style: listStyle, children: part.items.map((item, i) => /* @__PURE__ */ jsxRuntime.jsx(UnorderedItem, { item }, item.id ?? i)) })
  ] });
}
KeypointsRenderer.displayName = "KeypointsRenderer";
var wrapperStyle2 = {
  margin: "0.5rem 0"
};
var headingStyle = {
  margin: "0 0 0.6rem",
  fontSize: "0.8rem",
  fontWeight: 700,
  letterSpacing: "0.06em",
  textTransform: "uppercase",
  color: "#888"
};
var listStyle = {
  listStyle: "none",
  margin: 0,
  padding: 0,
  display: "flex",
  flexDirection: "column",
  gap: "0.45rem"
};
var itemBaseStyle = {
  display: "flex",
  alignItems: "baseline",
  gap: "0.6rem",
  lineHeight: 1.55
};
var numberBadgeStyle = {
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
  lineHeight: 1
};
var bulletStyle = {
  flexShrink: 0,
  width: "1.35rem",
  textAlign: "center",
  color: "#3b82f6",
  fontWeight: 700,
  fontSize: "1.1em",
  lineHeight: 1,
  userSelect: "none"
};
var richMarkerStyle = {
  fontSize: "1em",
  color: "inherit",
  fontWeight: "normal"
};
var nestedBulletStyle = {
  color: "#94a3b8",
  fontSize: "0.85em"
};
var itemTextStyle = {
  flex: 1,
  fontSize: "0.9375rem",
  color: "#1e293b"
};
registry.register("keypoints", KeypointsRenderer);

// src/renderers/index.ts
function registerDefaultRenderers() {
}

exports.AIRenderer = AIRenderer;
exports.CodeRenderer = CodeRenderer;
exports.KeypointsRenderer = KeypointsRenderer;
exports.RendererRegistryError = RendererRegistryError;
exports.RendererRegistryInstance = RendererRegistryInstance;
exports.TextRenderer = TextRenderer;
exports.UnknownRenderer = UnknownRenderer;
exports.registerDefaultRenderers = registerDefaultRenderers;
exports.registry = registry;
//# sourceMappingURL=index.cjs.map
//# sourceMappingURL=index.cjs.map