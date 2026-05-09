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

import type { ComponentType } from "react";
import type {
  AIRenderPart,
  AIRenderPartType,
  ExtractPart,
} from "./types";

// ---------------------------------------------------------------------------
// Renderer component types
// ---------------------------------------------------------------------------

/**
 * Props passed to every renderer component.
 *
 * @template T - The discriminant type literal (e.g. `"code"`).
 *
 * TypeScript infers the exact part shape from `T`, so a renderer registered
 * for `"code"` will receive `CodePart`, never a wider union type.
 */
export interface RendererProps<T extends AIRenderPartType> {
  /** The concrete part data to render, narrowed to the registered type. */
  part: ExtractPart<T>;
}

/**
 * A React component capable of rendering a specific part type `T`.
 *
 * @template T - The discriminant type literal this renderer handles.
 */
export type PartRendererComponent<T extends AIRenderPartType> = ComponentType<
  RendererProps<T>
>;

/**
 * Props for the fallback renderer.
 * Receives the full union since the type is unknown at registration time.
 */
export interface FallbackRendererProps {
  /** The unrecognised part that no registered renderer could handle. */
  part: AIRenderPart;
  /**
   * The `type` string that was looked up.
   * May differ from `part.type` if the registry is used with unknown strings.
   */
  partType: string;
}

/** A React component rendered when no registered renderer matches a part type. */
export type FallbackRendererComponent = ComponentType<FallbackRendererProps>;

// ---------------------------------------------------------------------------
// Internal storage — heterogeneous map with a type-safe façade
// ---------------------------------------------------------------------------

/**
 * Internal mapped type that stores a correctly typed renderer component for
 * each registered `AIRenderPartType`.
 *
 * Partial because not every part type needs to be registered upfront.
 */
type RendererMap = {
  [K in AIRenderPartType]?: PartRendererComponent<K>;
};

// ---------------------------------------------------------------------------
// Plugin interface
// ---------------------------------------------------------------------------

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
export interface RendererPlugin {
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

// ---------------------------------------------------------------------------
// Registration options
// ---------------------------------------------------------------------------

/**
 * Options accepted by {@link RendererRegistryInstance.register}.
 */
export interface RegisterOptions {
  /**
   * When `true`, silently replaces any existing renderer for the given type.
   * When `false` (default), throws a {@link RendererRegistryError} if a
   * renderer is already registered.
   *
   * @default false
   */
  override?: boolean;
}

// ---------------------------------------------------------------------------
// Custom error
// ---------------------------------------------------------------------------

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
export class RendererRegistryError extends Error {
  constructor(message: string) {
    super(`[RendererRegistry] ${message}`);
    this.name = "RendererRegistryError";
  }
}

// ---------------------------------------------------------------------------
// Registry snapshot (for debugging / serialisation)
// ---------------------------------------------------------------------------

/**
 * A read-only description of the registry's current state.
 * Useful for debugging, testing, and introspection tooling.
 */
export interface RegistrySnapshot {
  /** All currently registered part type keys. */
  registeredTypes: AIRenderPartType[];
  /** Whether a fallback renderer is currently set. */
  hasFallback: boolean;
  /** Names of all plugins that have been applied, in order. */
  appliedPlugins: string[];
}

// ---------------------------------------------------------------------------
// Core registry class
// ---------------------------------------------------------------------------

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
export class RendererRegistryInstance {
  /** Internal map — access via the typed façade methods only. */
  readonly #renderers: Map<AIRenderPartType, PartRendererComponent<AIRenderPartType>>;

  /** Optional renderer used when no registered component matches a type. */
  #fallback: FallbackRendererComponent | null = null;

  /** Tracks applied plugin names in insertion order. */
  readonly #appliedPlugins: string[] = [];

  constructor() {
    this.#renderers = new Map();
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
  register<T extends AIRenderPartType>(
    type: T,
    component: PartRendererComponent<T>,
    options: RegisterOptions = {},
  ): this {
    if (this.#renderers.has(type) && !options.override) {
      throw new RendererRegistryError(
        `A renderer for "${type}" is already registered. ` +
          `Pass { override: true } to replace it intentionally.`,
      );
    }
    // The double cast (via unknown) is an intentional escape hatch at the
    // storage boundary. React component props are contravariant, so
    // PartRendererComponent<T> and PartRendererComponent<AIRenderPartType>
    // are not directly assignable. The public `get<T>` re-casts on the way
    // out, restoring precise typing at the call site.
    this.#renderers.set(
      type,
      component as unknown as PartRendererComponent<AIRenderPartType>,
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
  unregister(type: AIRenderPartType): this {
    this.#renderers.delete(type);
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
  get<T extends AIRenderPartType>(
    type: T,
  ): PartRendererComponent<T> | undefined {
    // Retrieve from the internal map and re-cast to the precise T-bound type.
    return this.#renderers.get(type) as PartRendererComponent<T> | undefined;
  }

  /**
   * Returns `true` if a renderer is currently registered for `type`.
   *
   * @example
   * ```ts
   * if (!registry.has("tree")) console.warn("No tree renderer installed");
   * ```
   */
  has(type: AIRenderPartType): boolean {
    return this.#renderers.has(type);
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
  resolve<T extends AIRenderPartType>(
    type: T,
  ): { component: PartRendererComponent<T>; isFallback: false } | { component: FallbackRendererComponent; isFallback: true } | { component: undefined; isFallback: false } {
    const specific = this.get(type);
    if (specific) return { component: specific, isFallback: false };

    if (this.#fallback) return { component: this.#fallback, isFallback: true };

    return { component: undefined, isFallback: false };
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
  setFallback(component: FallbackRendererComponent): this {
    this.#fallback = component;
    return this;
  }

  /**
   * Removes the current fallback renderer.
   */
  clearFallback(): this {
    this.#fallback = null;
    return this;
  }

  /**
   * Returns the currently registered fallback renderer, or `null`.
   */
  getFallback(): FallbackRendererComponent | null {
    return this.#fallback;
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
  use(plugin: RendererPlugin, options: RegisterOptions = {}): this {
    const entries = Object.entries(plugin.renderers) as Array<
      [AIRenderPartType, PartRendererComponent<AIRenderPartType>]
    >;

    for (const [type, component] of entries) {
      if (component) {
        this.register(type, component, options);
      }
    }

    this.#appliedPlugins.push(plugin.name);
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
  snapshot(): RegistrySnapshot {
    return {
      registeredTypes: [...this.#renderers.keys()] as AIRenderPartType[],
      hasFallback: this.#fallback !== null,
      appliedPlugins: [...this.#appliedPlugins],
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
  clear(): this {
    this.#renderers.clear();
    this.#fallback = null;
    this.#appliedPlugins.length = 0;
    return this;
  }
}

// ---------------------------------------------------------------------------
// Singleton
// ---------------------------------------------------------------------------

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
export const registry = new RendererRegistryInstance();
