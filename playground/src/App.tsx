import { useState } from "react";
import { AIRenderer, registerDefaultRenderers } from "parts-parser";
import { scenarios, type Scenario } from "./fixtures";

// Registers TextRenderer + CodeRenderer with the default registry.
// Called once at module-evaluation time — safe to call multiple times.
registerDefaultRenderers();

// ---------------------------------------------------------------------------
// Scenario tab bar
// ---------------------------------------------------------------------------

interface TabBarProps {
  scenarios: Scenario[];
  active: string;
  onSelect: (id: string) => void;
}

function TabBar({ scenarios, active, onSelect }: TabBarProps) {
  return (
    <div style={tabBarStyle}>
      {scenarios.map((s) => (
        <button
          key={s.id}
          onClick={() => onSelect(s.id)}
          style={{
            ...tabStyle,
            ...(active === s.id ? tabActiveStyle : {}),
          }}
          title={s.description}
        >
          {s.label}
        </button>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Raw parts inspector
// ---------------------------------------------------------------------------

interface InspectorProps {
  parts: Scenario["parts"];
}

function Inspector({ parts }: InspectorProps) {
  const [open, setOpen] = useState(false);
  return (
    <div style={inspectorWrapperStyle}>
      <button onClick={() => setOpen((v) => !v)} style={inspectorToggleStyle}>
        {open ? "▾" : "▸"} Raw parts ({parts.length})
      </button>
      {open && (
        <pre style={inspectorPreStyle}>
          {JSON.stringify(parts, null, 2)}
        </pre>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// App
// ---------------------------------------------------------------------------

export function App() {
  const [activeId, setActiveId] = useState(scenarios[0].id);
  const scenario = scenarios.find((s) => s.id === activeId)!;

  return (
    <div style={layoutStyle}>
      {/* Header */}
      <header style={headerStyle}>
        <div style={headerInnerStyle}>
          <span style={logoStyle}>parts-parser</span>
          <span style={badgeStyle}>playground</span>
        </div>
      </header>

      {/* Main */}
      <main style={mainStyle}>
        {/* Sidebar controls */}
        <aside style={sidebarStyle}>
          <p style={sidebarLabelStyle}>Scenario</p>
          <TabBar
            scenarios={scenarios}
            active={activeId}
            onSelect={setActiveId}
          />
          <p style={descriptionStyle}>{scenario.description}</p>
          <hr style={dividerStyle} />
          <Inspector parts={scenario.parts} />
        </aside>

        {/* Renderer output */}
        <section style={outputSectionStyle}>
          <div style={outputCardStyle}>
            <AIRenderer
              parts={scenario.parts}
              className="renderer-output"
            />
          </div>
        </section>
      </main>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Styles
// ---------------------------------------------------------------------------

const layoutStyle: React.CSSProperties = {
  minHeight: "100vh",
  display: "flex",
  flexDirection: "column",
};

const headerStyle: React.CSSProperties = {
  background: "#fff",
  borderBottom: "1px solid #e5e5e5",
  padding: "0 1.5rem",
  position: "sticky",
  top: 0,
  zIndex: 10,
};

const headerInnerStyle: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: "0.5rem",
  height: "52px",
};

const logoStyle: React.CSSProperties = {
  fontFamily: "monospace",
  fontWeight: 700,
  fontSize: "1rem",
  color: "#111",
};

const badgeStyle: React.CSSProperties = {
  fontSize: "0.7rem",
  fontWeight: 600,
  padding: "0.1em 0.45em",
  background: "#f0f0f0",
  borderRadius: "0.25rem",
  color: "#666",
  letterSpacing: "0.04em",
  textTransform: "uppercase",
};

const mainStyle: React.CSSProperties = {
  flex: 1,
  display: "flex",
  gap: "1.5rem",
  maxWidth: "1200px",
  width: "100%",
  margin: "0 auto",
  padding: "1.5rem",
  alignItems: "flex-start",
};

const sidebarStyle: React.CSSProperties = {
  width: "220px",
  flexShrink: 0,
  position: "sticky",
  top: "68px",
};

const sidebarLabelStyle: React.CSSProperties = {
  fontSize: "0.7rem",
  fontWeight: 700,
  letterSpacing: "0.08em",
  textTransform: "uppercase",
  color: "#888",
  margin: "0 0 0.5rem",
};

const tabBarStyle: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: "0.25rem",
};

const tabStyle: React.CSSProperties = {
  width: "100%",
  textAlign: "left",
  background: "transparent",
  border: "none",
  borderRadius: "0.375rem",
  padding: "0.4rem 0.65rem",
  fontSize: "0.875rem",
  cursor: "pointer",
  color: "#444",
  transition: "background 0.1s",
};

const tabActiveStyle: React.CSSProperties = {
  background: "#fff",
  color: "#111",
  fontWeight: 600,
  boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
};

const descriptionStyle: React.CSSProperties = {
  fontSize: "0.75rem",
  color: "#777",
  margin: "0.75rem 0 0",
  lineHeight: 1.5,
};

const dividerStyle: React.CSSProperties = {
  border: "none",
  borderTop: "1px solid #e5e5e5",
  margin: "1rem 0",
};

const inspectorWrapperStyle: React.CSSProperties = {};

const inspectorToggleStyle: React.CSSProperties = {
  background: "none",
  border: "none",
  padding: 0,
  cursor: "pointer",
  fontSize: "0.75rem",
  color: "#888",
  fontFamily: "monospace",
};

const inspectorPreStyle: React.CSSProperties = {
  marginTop: "0.5rem",
  padding: "0.75rem",
  background: "#fff",
  border: "1px solid #e5e5e5",
  borderRadius: "0.375rem",
  fontSize: "0.7rem",
  overflowX: "auto",
  maxHeight: "400px",
  overflowY: "auto",
  color: "#333",
  lineHeight: 1.5,
};

const outputSectionStyle: React.CSSProperties = {
  flex: 1,
  minWidth: 0,
};

const outputCardStyle: React.CSSProperties = {
  background: "#fff",
  borderRadius: "0.5rem",
  padding: "1.75rem 2rem",
  boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
  minHeight: "200px",
};
