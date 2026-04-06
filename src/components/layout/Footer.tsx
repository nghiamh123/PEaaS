"use client";

export function Footer() {
  return (
    <footer>
      <div className="grid-divider" aria-hidden="true" />
      <div
        style={{
          padding: "32px 48px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 16,
        }}
      >
        <a
          href="/"
          className="navbar__logo"
          style={{ borderRight: "none", padding: 0, fontSize: 12 }}
          aria-label="PromptMaster AI"
        >
          PROMPT<span>MASTER</span>
        </a>
        <p
          className="mono"
          style={{ color: "var(--text-muted)", fontSize: 11, letterSpacing: "0.06em" }}
        >
          © {new Date().getFullYear()} PromptMaster AI · Built on Next.js 15 + OpenAI o1-preview
        </p>
        <nav aria-label="Footer navigation">
          <ul style={{ display: "flex", gap: 24, listStyle: "none" }}>
            {["Privacy", "Terms", "Contact"].map((link) => (
              <li key={link}>
                <a
                  href={`/${link.toLowerCase()}`}
                  style={{
                    color: "var(--text-muted)",
                    textDecoration: "none",
                    fontSize: 13,
                    transition: "color 150ms ease",
                  }}
                  onMouseEnter={(e) =>
                    ((e.currentTarget as HTMLAnchorElement).style.color =
                      "var(--text-primary)")
                  }
                  onMouseLeave={(e) =>
                    ((e.currentTarget as HTMLAnchorElement).style.color =
                      "var(--text-muted)")
                  }
                >
                  {link}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  );
}
