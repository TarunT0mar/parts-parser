import type { AIRenderPart } from "parts-parser";

export const textParts: AIRenderPart[] = [
  {
    type: "text",
    id: "text-1",
    content: `# Getting Started with TypeScript

TypeScript is a **strongly typed** superset of JavaScript that compiles to plain JavaScript. It adds optional static typing and class-based object-oriented programming to the language.

## Key Features

- **Static typing** — catch errors at compile time, not runtime
- **Type inference** — TypeScript infers types so you write less boilerplate
- **Interfaces** — describe object shapes with precision
- **Generics** — write reusable, type-safe utilities

## Installation

Install TypeScript globally with your package manager:

\`\`\`bash
npm install -g typescript
bun add -g typescript
\`\`\`

Then initialize a project:

\`\`\`bash
tsc --init
\`\`\`

## Your First Typed Function

\`\`\`typescript
function greet(name: string): string {
  return \`Hello, \${name}!\`;
}

console.log(greet("world")); // "Hello, world!"
\`\`\`

## Inline Code

Use the \`interface\` keyword to define object shapes, \`type\` aliases for unions, and \`as const\` for literal types.

> **Tip:** Enable \`"strict": true\` in \`tsconfig.json\` to unlock the full power of TypeScript's type checker.
`,
  },
  {
    type: "text",
    id: "text-2",
    format: "plain",
    content: `This is plain text — no Markdown processing.
Line breaks are preserved exactly.
  Indentation is respected too.
Done.`,
  },
];
