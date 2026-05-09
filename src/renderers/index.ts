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

// Side-effect imports — each registers itself with the default registry
import "./TextRenderer";
import "./CodeRenderer";
import "./KeypointsRenderer";

export { TextRenderer } from "./TextRenderer";
export { CodeRenderer } from "./CodeRenderer";
export { KeypointsRenderer } from "./KeypointsRenderer";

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
export function registerDefaultRenderers(): void {
  // Intentionally empty: the side-effect imports above run once per module
  // evaluation, which is all that is needed. This function exists as an
  // explicit, documentable call site for consumers who prefer imperative APIs.
}
