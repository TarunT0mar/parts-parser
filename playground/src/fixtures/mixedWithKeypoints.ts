import type { AIRenderPart } from "parts-parser";

/**
 * Simulates a realistic AI code-review response that mixes
 * text prose, code blocks, and keypoint lists — the most common
 * pattern in AI assistant replies.
 */
export const mixedWithKeypoints: AIRenderPart[] = [
  // Opening context
  {
    type: "text",
    id: "review-intro",
    content: `## Code Review: \`useAuth\` hook

I reviewed your authentication hook. The logic is mostly sound, but there are **three issues** that need fixing before this ships.`,
  },

  // Ordered problem list
  {
    type: "keypoints",
    id: "review-issues",
    heading: "Issues found",
    listStyle: "ordered",
    items: [
      {
        id: "i1",
        marker: "❌",
        text: "Token is stored in localStorage — vulnerable to XSS attacks",
      },
      {
        id: "i2",
        marker: "⚠️",
        text: "No refresh-token rotation — sessions expire silently with no feedback",
      },
      {
        id: "i3",
        marker: "⚠️",
        text: "useEffect dependency array is missing `router` — causes stale closure on navigation",
      },
    ],
  },

  // Bridge text before first code block
  {
    type: "text",
    id: "review-bridge-1",
    content: `### Issue 1 — XSS-safe token storage

Replace \`localStorage\` with an \`httpOnly\` cookie set by the server. The client should never read the raw token — it just needs to know whether the user *is* authenticated.

**Current implementation (vulnerable):**`,
  },

  // Bad code
  {
    type: "code",
    id: "review-code-bad",
    language: "typescript",
    filename: "hooks/useAuth.ts (before)",
    code: `export function useAuth() {
  const [user, setUser] = useState<User | null>(null);

  async function login(credentials: Credentials) {
    const { token, user } = await api.login(credentials);
    // ❌ Never store tokens in localStorage
    localStorage.setItem("token", token);
    setUser(user);
  }

  async function fetchProtected(url: string) {
    // ❌ Token readable by any script on the page
    const token = localStorage.getItem("token");
    return fetch(url, {
      headers: { Authorization: \`Bearer \${token}\` },
    });
  }

  return { user, login };
}`,
  },

  // Fix explanation
  {
    type: "text",
    id: "review-bridge-2",
    content: `**Fixed implementation — cookie-based session:**`,
  },

  // Good code
  {
    type: "code",
    id: "review-code-good",
    language: "typescript",
    filename: "hooks/useAuth.ts (after)",
    code: `export function useAuth() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);

  async function login(credentials: Credentials) {
    // ✅ Server sets httpOnly cookie — client never touches the token
    const { user } = await api.login(credentials);
    setUser(user);
    router.push("/dashboard");
  }

  // ✅ Credentials sent automatically via cookie — no manual header needed
  async function fetchProtected(url: string) {
    return fetch(url, { credentials: "include" });
  }

  // ✅ router in dep array — no stale closure on navigation
  useEffect(() => {
    api.getSession().then(setUser).catch(() => {
      router.push("/login");
    });
  }, [router]);

  return { user, login };
}`,
  },

  // Summary keypoints
  {
    type: "keypoints",
    id: "review-summary",
    heading: "Changes made",
    listStyle: "unordered",
    items: [
      {
        id: "c1",
        marker: "✅",
        text: "Removed localStorage — token now lives in an httpOnly cookie",
      },
      {
        id: "c2",
        marker: "✅",
        text: 'Added credentials: "include" to all protected fetch calls',
      },
      {
        id: "c3",
        marker: "✅",
        text: "Fixed useEffect dependency array — router is now declared",
      },
      {
        id: "c4",
        marker: "→",
        text: "Follow-up: add a server-side /api/auth/refresh endpoint for silent token rotation",
        depth: 1,
      },
      {
        id: "c5",
        marker: "→",
        text: "Consider wrapping fetchProtected in a React Query mutation for loading/error state",
        depth: 1,
      },
    ],
  },

  // Closing note
  {
    type: "text",
    id: "review-outro",
    content: `> **Security note:** \`httpOnly\` cookies prevent JavaScript from reading the token, but you still need \`SameSite=Strict\` (or \`Lax\`) and \`Secure\` flags on the cookie to fully mitigate CSRF and network sniffing attacks. Configure these on the server when you set the cookie.`,
  },
];
