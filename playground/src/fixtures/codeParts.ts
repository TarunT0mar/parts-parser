import type { AIRenderPart } from "parts-parser";

export const codeParts: AIRenderPart[] = [
  {
    type: "code",
    id: "code-ts",
    language: "typescript",
    filename: "src/utils/debounce.ts",
    code: `export function debounce<T extends (...args: unknown[]) => unknown>(
  fn: T,
  delay: number,
): (...args: Parameters<T>) => void {
  let timer: ReturnType<typeof setTimeout>;

  return (...args: Parameters<T>) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

// Usage
const handleResize = debounce(() => {
  console.log("resized:", window.innerWidth);
}, 150);

window.addEventListener("resize", handleResize);`,
  },
  {
    type: "code",
    id: "code-python",
    language: "python",
    title: "Fibonacci generator",
    code: `from typing import Generator


def fibonacci(n: int) -> Generator[int, None, None]:
    """Yield the first n Fibonacci numbers."""
    a, b = 0, 1
    for _ in range(n):
        yield a
        a, b = b, a + b


for num in fibonacci(10):
    print(num)
# 0 1 1 2 3 5 8 13 21 34`,
  },
  {
    type: "code",
    id: "code-bash",
    language: "bash",
    title: "Project setup",
    code: `# Clone and bootstrap
git clone https://github.com/your-org/your-repo.git
cd your-repo

# Install dependencies
bun install

# Pull environment variables
vercel env pull .env.local

# Start dev server
bun run dev`,
  },
  {
    type: "code",
    id: "code-json",
    language: "json",
    filename: "tsconfig.json",
    code: `{
  "compilerOptions": {
    "target": "ES2020",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "jsx": "react-jsx",
    "strict": true,
    "declaration": true,
    "outDir": "./dist",
    "rootDir": "./src"
  },
  "include": ["src"],
  "exclude": ["node_modules", "dist"]
}`,
  },
];
