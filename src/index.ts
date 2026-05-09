// parts-parser
// Main library entry point — exports added here as features are built

export type {
  // Base
  BasePart,
  // Part types
  TextPart,
  CodePart,
  KeypointItem,
  KeypointsPart,
  TreeNode,
  TreePart,
  // Union
  AIRenderPart,
  // Utilities
  AIRenderPartType,
  ExtractPart,
} from "./core/types";

export type {
  // Renderer component types
  RendererProps,
  PartRendererComponent,
  FallbackRendererProps,
  FallbackRendererComponent,
  // Plugin system
  RendererPlugin,
  RegisterOptions,
  // Introspection
  RegistrySnapshot,
} from "./core/RendererRegistry";

export {
  // Registry class (for isolated instances)
  RendererRegistryInstance,
  // Custom error
  RendererRegistryError,
  // Global singleton
  registry,
} from "./core/RendererRegistry";

export type { AIRendererProps } from "./core/AIRenderer";
export { AIRenderer, UnknownRenderer } from "./core/AIRenderer";

export { TextRenderer, CodeRenderer, KeypointsRenderer, registerDefaultRenderers } from "./renderers";
