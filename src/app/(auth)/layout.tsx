import { AuthOrb } from "@/components/auth/AuthOrb";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="auth-layout">
      {/* Visual Side (Hidden on Mobile) */}
      <div className="auth-layout__visual" aria-hidden="true">
        <div style={{ width: 400, height: 400 }}>
          <AuthOrb />
        </div>
        
        {/* Decorative elements */}
        <div className="atmo-bg" style={{ opacity: 0.4 }}>
          <div className="atmo-bg__orb atmo-bg__orb--purple" style={{ top: '20%', left: '20%' }} />
          <div className="atmo-bg__orb atmo-bg__orb--cyan" style={{ bottom: '20%', right: '20%', background: 'var(--accent-cyan)' }} />
        </div>
      </div>

      {/* Form Side */}
      <div className="auth-layout__form">
        {children}
      </div>
    </div>
  );
}
