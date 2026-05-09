import type { AIRenderPart } from "parts-parser";

export const keypointsParts: AIRenderPart[] = [
  // --- Unordered: plain bullets ---
  {
    type: "keypoints",
    id: "kp-unordered",
    heading: "Why TypeScript over JavaScript",
    listStyle: "unordered",
    items: [
      { id: "k1", text: "Catches type errors at compile time, before code ever runs" },
      { id: "k2", text: "Rich IDE support — autocomplete, inline docs, safe refactors" },
      { id: "k3", text: "Makes large codebases maintainable as teams grow" },
      {
        id: "k4",
        text: "Gradual adoption — add types incrementally to existing JS projects",
        depth: 1,
      },
      {
        id: "k5",
        text: "Works alongside JSDoc for projects that can't use a build step",
        depth: 1,
      },
      { id: "k6", text: "Compiles away entirely — zero runtime overhead" },
    ],
  },

  // --- Ordered: ranked / step list ---
  {
    type: "keypoints",
    id: "kp-ordered",
    heading: "Setup steps",
    listStyle: "ordered",
    items: [
      { id: "s1", text: "Install TypeScript: bun add -d typescript" },
      { id: "s2", text: "Generate a tsconfig: npx tsc --init" },
      { id: "s3", text: 'Enable "strict": true for maximum safety' },
      { id: "s4", text: "Rename your entry file from .js to .ts" },
      { id: "s5", text: "Fix the type errors the compiler surfaces" },
      { id: "s6", text: "Add a build script to package.json and ship it" },
    ],
  },

  // --- Emoji markers: custom icons per item ---
  {
    type: "keypoints",
    id: "kp-markers",
    heading: "Code review checklist",
    listStyle: "unordered",
    items: [
      { id: "m1", marker: "✅", text: "All functions have explicit return types" },
      { id: "m2", marker: "✅", text: "No implicit any — strict mode is on" },
      { id: "m3", marker: "⚠️", text: "Two TODO comments left in auth middleware" },
      { id: "m4", marker: "❌", text: "Missing error boundary around the payment form" },
      { id: "m5", marker: "→", text: "Consider extracting useUserData into a shared hook" },
      {
        id: "m6",
        marker: "→",
        text: "The config object shape is duplicated — define a single interface",
        depth: 1,
      },
    ],
  },

  // --- Nested depth: hierarchical breakdown ---
  {
    type: "keypoints",
    id: "kp-nested",
    heading: "Architecture layers",
    listStyle: "unordered",
    items: [
      { id: "n1", text: "Presentation layer" },
      { id: "n2", text: "React components and pages", depth: 1 },
      { id: "n3", text: "Global state via Zustand", depth: 1 },
      { id: "n4", text: "Application layer" },
      { id: "n5", text: "Business logic in plain TypeScript modules", depth: 1 },
      { id: "n6", text: "Validation with Zod schemas", depth: 1 },
      { id: "n7", text: "Data layer" },
      { id: "n8", text: "Drizzle ORM for type-safe queries", depth: 1 },
      { id: "n9", text: "Neon Postgres (serverless)", depth: 1 },
      { id: "n10", text: "Redis for session caching", depth: 2 },
    ],
  },
];
