# PromptMaster AI (PEaaS) - Architecture

## Tech Stack
- **Framework:** Next.js 15 (App Router) with React Server Components (RSC)
- **Language:** TypeScript
- **Styling:** Tailwind CSS, Framer Motion
- **3D Graphics:** Three.js (React Three Fiber)
- **Backend & Auth:** Supabase (PostgreSQL, Auth with Email Verification)
- **Payments:** Stripe (Subscription model)
- **AI Integration:** OpenAI SDK (o1-preview, gpt-4o)

## Key Architectural Decisions
- **SEO & Performance (100 Lighthouse Score):** Use Static Site Generation (SSG) and Server-Side Rendering (SSR) for all static marketing pages and SEO-critical content.
- **Client-Side Interactivity:** Use `"use client"` directives specifically for isolated interactive components (Framer Motion animations, React Three Fiber scenes).
- **Edge/Serverless:** API routes and Server Actions for handling AI generation and Stripe webhooks.

## Directory Structure

```text
PromptMaster/
├── .github/                   # CI/CD workflows (Lighthouse CI, etc.)
├── public/                    # Static assets (3D models, images, fonts)
│   ├── models/                # GLTF/GLB models for Three.js
│   └── robots.txt             # SEO configuration
├── src/
│   ├── app/                   # Next.js 15 App Router
│   │   ├── (auth)/            # Auth routes (login, register, verify)
│   │   │   ├── login/page.tsx
│   │   │   └── verify/page.tsx
│   │   ├── (dashboard)/       # Authenticated routes
│   │   │   ├── layout.tsx
│   │   │   ├── generate/page.tsx
│   │   │   └── history/page.tsx
│   │   ├── api/               # API Routes / Webhooks
│   │   │   ├── stripe/route.ts
│   │   │   └── generate/route.ts
│   │   ├── globals.css        # Tailwind directives
│   │   ├── layout.tsx         # Root layout (SEO meta tags, Providers)
│   │   └── page.tsx           # Landing page (SSR + RSC)
│   ├── components/            # Reusable UI components
│   │   ├── 3d/                # React Three Fiber components
│   │   ├── animations/        # Framer Motion wrappers
│   │   ├── layout/            # Navbar, Footer, Sidebar
│   │   └── ui/                # Base UI elements (buttons, inputs)
│   ├── lib/                   # Utility functions & configs
│   │   ├── supabase/          # Supabase client (browser/server)
│   │   ├── stripe/            # Stripe client setup
│   │   └── openai/            # OpenAI SDK wrappers
│   ├── hooks/                 # Custom React hooks
│   ├── types/                 # TypeScript interfaces/types
│   └── server/                # Next.js Server Actions
│       ├── auth.actions.ts
│       └── ai.actions.ts
├── supabase/                  # Supabase local development & migrations
│   └── migrations/
│       └── 0000_initial_schema.sql
├── architecture.md            # This file
├── schema.sql                 # Database schema reference
├── next.config.ts             # Next.js configuration
├── tailwind.config.ts         # Tailwind configuration
├── tsconfig.json              # TypeScript configuration
└── package.json
```
