import type { Metadata } from "next";
import { Suspense, lazy } from "react";
import { TextRevealLines, FadeUp } from "@/components/animations/TextReveal";
import { MagneticCard } from "@/components/ui/MagneticCard";
import PromptDashboard from "@/components/ui/PromptDashboard";
import { Footer } from "@/components/layout/Footer";

// ─── Pricing Data ─────────────────────────────────────────────────────────────
const PRICING_PLANS = [
  {
    name: "Starter",
    price: "19",
    conv: "~475k VNĐ",
    features: ["30 generations / mo", "o1-preview engine", "Standard latency", "Email support"],
    tag: "Entry",
  },
  {
    name: "Pro",
    price: "49",
    conv: "~1.2tr VNĐ",
    features: ["100 generations / mo", "Priority o1-preview", "Fastest response", "24/7 Priority support"],
    tag: "Recommended",
    highlight: true,
  },
  {
    name: "Elite",
    price: "99",
    conv: "~2.4tr VNĐ",
    features: ["300 generations / mo", "All Pro features", "Custom workflows", "Dedicated manager"],
    tag: "Scale",
  },
];

// ─── Lazy-load heavy 3D scene ─────────────────────────────────────────────────
const HeroScene = lazy(() => import("@/components/3d/HeroScene"));

// ─── SEO Metadata ─────────────────────────────────────────────────────────────
export const metadata: Metadata = {
  title: "PromptMaster AI — Engineer Perfect Prompts in Seconds",
  description:
    "Transform your raw ideas into meticulously crafted AI prompts. Powered by OpenAI o1-preview. Used by creators, engineers, and studios worldwide.",
  keywords: [
    "AI prompt engineering",
    "prompt generator",
    "OpenAI o1",
    "image prompt",
    "midjourney prompt",
    "AI tool",
    "PromptMaster",
  ],
  openGraph: {
    title: "PromptMaster AI — Engineer Perfect Prompts",
    description:
      "Transform raw ideas into meticulously crafted AI prompts with OpenAI o1-preview.",
    type: "website",
    url: "https://promptmaster.ai",
    images: [{ url: "/og-image.jpg", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "PromptMaster AI",
    description: "Engineer perfect AI prompts in seconds.",
  },
  robots: { index: true, follow: true },
};

// ─── Feature data ─────────────────────────────────────────────────────────────
const FEATURES = [
  {
    icon: "⚡",
    tag: "01",
    title: "o1-Preview Powered",
    desc: "Harness OpenAI's most advanced reasoning model to engineer prompts that think deeper than ever before.",
  },
  {
    icon: "🎭",
    tag: "02",
    title: "Style Intelligence",
    desc: "From cinematic to anime — our system adapts tone, vocabulary, and structure to your chosen aesthetic.",
  },
  {
    icon: "📚",
    tag: "03",
    title: "Prompt History",
    desc: "Every generation is archived. Search, remix, and refine your prompt library over time.",
  },
  {
    icon: "🔐",
    tag: "04",
    title: "Secure by Design",
    desc: "Supabase Row-Level Security ensures your prompts are always private and accessible only to you.",
  },
  {
    icon: "🎨",
    tag: "05",
    title: "Multi-Domain",
    desc: "Image, video, audio, code, 3D scenes — one interface to rule all AI generation modalities.",
  },
  {
    icon: "🚀",
    tag: "06",
    title: "Instant Deploy",
    desc: "Built on Next.js 15 with Edge-ready API routes. Zero cold starts, global delivery.",
  },
];

const STATS = [
  { value: "10K+",   label: "Prompts Generated" },
  { value: "98%",    label: "Quality Score" },
  { value: "o1",     label: "Model Tier" },
  { value: "<1.5s",  label: "Avg Response" },
];

// ─── Navbar ───────────────────────────────────────────────────────────────────
function Navbar() {
  return (
    <header>
      <nav className="navbar" aria-label="Main navigation">
        <a className="navbar__logo" href="/" aria-label="PromptMaster AI Home">
          PROMPT<span>MASTER</span>
        </a>
        <ul className="navbar__nav" role="list">
          <li><a href="#generate">Generate</a></li>
          <li><a href="#features">Features</a></li>
          <li><a href="#pricing">Pricing</a></li>
          <li><a href="/history">History</a></li>
        </ul>
        <div className="navbar__actions">
          <a href="/login" className="btn btn--ghost" style={{ fontSize: 13, padding: "7px 18px" }}>
            Sign In
          </a>
          <a href="/register" className="btn btn--primary" style={{ fontSize: 13, padding: "7px 18px" }}>
            Start Free ↗
          </a>
        </div>
      </nav>
    </header>
  );
}

// ─── Atmospheric background orbs ──────────────────────────────────────────────
function AtmoBg() {
  return (
    <div className="atmo-bg" aria-hidden="true">
      <div className="atmo-bg__orb atmo-bg__orb--purple" />
      <div className="atmo-bg__orb atmo-bg__orb--magenta" />
      <div className="atmo-bg__orb atmo-bg__orb--red" />
    </div>
  );
}

// ─── Hero Section ─────────────────────────────────────────────────────────────
function HeroSection() {
  return (
    <section
      className="hero grid-bg"
      aria-labelledby="hero-headline"
      style={{ paddingTop: "var(--nav-height)" }}
    >
      {/* 3D Canvas Background */}
      <div className="hero__canvas" aria-hidden="true">
        <Suspense fallback={null}>
          <HeroScene />
        </Suspense>
      </div>

      {/* HTML Content — always visible to crawlers */}
      <div className="hero__content">
        <FadeUp delay={0.1}>
          <div className="hero__badge" role="note">
            v2.0 — OpenAI o1-preview Engine
          </div>
        </FadeUp>

        {/* Main Headline — Text Reveal */}
        <TextRevealLines
          lines={["PROMPT", "MASTER", "AI"]}
          className="hero__headline"
          lineClassName="hero__headline-word"
          delay={0.25}
          duration={1.1}
        />

        {/*
          Hidden h1 for a11y / SEO — the visual headline is aria-hidden above
          because it's split into spans; this ensures proper document outline.
        */}
        <h1 id="hero-headline" className="sr-only">
          PromptMaster AI — Engineer Perfect Prompts in Seconds
        </h1>

        <div className="hero__sub">
          <FadeUp delay={0.7}>
            <p className="hero__description">
              Transform your raw ideas into meticulously engineered prompts.
              Powered by <strong style={{ color: "var(--accent-cyan)" }}>OpenAI o1-preview</strong>.
              Built for creators, engineers, and studios.
            </p>
            <div style={{ marginTop: 28, display: "flex", gap: 12 }}>
              <a href="#generate" className="btn btn--primary">
                Start Generating
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </a>
              <a href="#features" className="btn btn--ghost">See How It Works</a>
            </div>
          </FadeUp>

          <FadeUp delay={0.9}>
            <div className="hero__meta" aria-label="Model information">
              <div style={{ marginBottom: 4 }}>
                <span style={{ color: "var(--accent-cyan)" }}>●</span> o1-preview · v2024-09
              </div>
              <div>Context: 128K tokens</div>
              <div>Latency: ~1.2s</div>
            </div>
          </FadeUp>
        </div>
      </div>
    </section>
  );
}

// ─── Stats Bar ────────────────────────────────────────────────────────────────
function StatsSection() {
  return (
    <section aria-label="Platform statistics">
      <div className="stats-bar">
        {STATS.map((stat, i) => (
          <FadeUp key={stat.label} delay={i * 0.08}>
            <div className="stats-bar__item">
              <div className="stats-bar__value" aria-label={stat.value}>{stat.value}</div>
              <div className="stats-bar__label">{stat.label}</div>
            </div>
          </FadeUp>
        ))}
      </div>
    </section>
  );
}

// ─── Generate Dashboard Section ───────────────────────────────────────────────
function GenerateSection() {
  return (
    <section id="generate" className="dashboard" aria-labelledby="generate-title">
      <div className="section" style={{ paddingTop: 100, paddingBottom: 100 }}>
        <FadeUp>
          <p className="section__label">// ai.engine</p>
          <h2 id="generate-title" className="section__title" style={{ marginBottom: 12 }}>
            Engineer Your Prompt
          </h2>
          <p style={{ color: "var(--text-secondary)", marginBottom: 48, maxWidth: 480, fontSize: 15 }}>
            Input your raw concept below. Our o1-preview engine transforms it into a
            detailed, production-ready prompt optimized for your target model.
          </p>
        </FadeUp>

        <FadeUp delay={0.15}>
          <PromptDashboard />
        </FadeUp>
      </div>
    </section>
  );
}

// ─── Features Section ─────────────────────────────────────────────────────────
function FeaturesSection() {
  return (
    <section id="features" aria-labelledby="features-title">
      <div className="grid-divider" aria-hidden="true" />
      <div className="section">
        <FadeUp>
          <p className="section__label">// capabilities</p>
          <h2 id="features-title" className="section__title" style={{ marginBottom: 64 }}>
            Built for{" "}
            <em>precision</em>
          </h2>
        </FadeUp>

        <FadeUp delay={0.1}>
          <div className="features-grid" role="list">
            {FEATURES.map((feature, i) => (
              <MagneticCard key={feature.tag} intensity={8}>
                <span className="feature-card__tag mono" aria-hidden="true">{feature.tag}</span>
                <div className="feature-card__icon" aria-hidden="true">{feature.icon}</div>
                <h3 className="feature-card__title">{feature.title}</h3>
                <p className="feature-card__desc">{feature.desc}</p>
              </MagneticCard>
            ))}
          </div>
        </FadeUp>
      </div>
    </section>
  );
}

// ─── CTA Section ─────────────────────────────────────────────────────────────
function CTASection() {
  return (
    <section aria-labelledby="cta-title">
      <div className="grid-divider" aria-hidden="true" />
      <div
        className="section"
        style={{
          textAlign: "center",
          padding: "160px 48px",
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* Decorative glow */}
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            width: 600,
            height: 300,
            background: "radial-gradient(ellipse, rgba(124,58,237,0.2) 0%, transparent 70%)",
            pointerEvents: "none",
          }}
        />

        <FadeUp>
          <p className="section__label" style={{ justifyContent: "center" }}>// get_started</p>
          <h2
            id="cta-title"
            className="section__title"
            style={{ maxWidth: 700, margin: "0 auto 24px" }}
          >
            Ready to engineer your{" "}
            <span
              style={{
                background: "linear-gradient(135deg, var(--accent-cyan), var(--accent-purple))",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
              }}
            >
              perfect prompt?
            </span>
          </h2>
          <p
            style={{
              color: "var(--text-secondary)",
              maxWidth: 420,
              margin: "0 auto 40px",
              fontSize: 16,
            }}
          >
            Join thousands of creators generating production-ready prompts
            with the power of o1-preview reasoning.
          </p>
          <div style={{ display: "flex", gap: 16, justifyContent: "center", flexWrap: "wrap" }}>
            <a href="/register" className="btn btn--primary" style={{ fontSize: 15, padding: "14px 32px" }}>
              Start Free — No Credit Card
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </a>
            <a href="#pricing" className="btn btn--ghost" style={{ fontSize: 15, padding: "14px 32px" }}>
              View Pricing
            </a>
          </div>
        </FadeUp>
      </div>
    </section>
  );
}




// ─── Pricing Section ──────────────────────────────────────────────────────────
function PricingSection() {
  return (
    <section id="pricing" aria-labelledby="pricing-title">
      <div className="grid-divider" aria-hidden="true" />
      <div className="section">
        <FadeUp>
          <p className="section__label">// investment</p>
          <h2 id="pricing-title" className="section__title" style={{ marginBottom: 64 }}>
            Choose your <em>tier</em>
          </h2>
        </FadeUp>

        <div className="pricing-grid">
          {PRICING_PLANS.map((plan, i) => (
            <FadeUp key={plan.name} delay={i * 0.1}>
              <MagneticCard intensity={plan.highlight ? 4 : 8} className={`pricing-card ${plan.highlight ? "pricing-card--highlight" : ""}`}>
                {plan.tag && <div className="pricing-tag">{plan.tag}</div>}
                <div className="pricing-card__name">{plan.name}</div>
                <div className="pricing-card__price-box">
                  <div className="pricing-card__price">
                    <sup>$</sup>{plan.price}<span>/mo</span>
                  </div>
                  <div className="pricing-card__conv">{plan.conv}</div>
                </div>
                <ul className="pricing-card__features" role="list">
                  {plan.features.map((feat) => (
                    <li key={feat} className="pricing-card__feature">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                      {feat}
                    </li>
                  ))}
                </ul>
                <a 
                  href="/register" 
                  className={`btn btn--pricing ${plan.highlight ? "btn--primary" : "btn--ghost"}`}
                >
                  Choose {plan.name}
                </a>
              </MagneticCard>
            </FadeUp>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function HomePage() {
  return (
    <>
      <AtmoBg />
      <Navbar />
      <main>
        <HeroSection />
        <StatsSection />
        <GenerateSection />
        <FeaturesSection />
        <PricingSection />
        <CTASection />
      </main>
      <Footer />
    </>
  );
}
