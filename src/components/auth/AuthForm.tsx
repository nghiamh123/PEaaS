"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";

// ─── Animation helpers ────────────────────────────────────────────────────────
const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } },
};

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.1 } },
};

// ─── Types ────────────────────────────────────────────────────────────────────
interface AuthFormProps {
  mode: "login" | "register";
  action: (formData: FormData) => Promise<{ error?: string; success?: boolean; message?: string }>;
}

// ─── Input Field Component ────────────────────────────────────────────────────
function AuthInput({
  id,
  name,
  type,
  label,
  placeholder,
  required = true,
}: {
  id: string;
  name: string;
  type: string;
  label: string;
  placeholder: string;
  required?: boolean;
}) {
  const [focused, setFocused] = useState(false);

  return (
    <motion.div variants={item} className="auth-field">
      <label htmlFor={id} className="auth-field__label">
        {label}
      </label>
      <div className={`auth-field__wrapper ${focused ? "auth-field__wrapper--focused" : ""}`}>
        <input
          id={id}
          name={name}
          type={type}
          placeholder={placeholder}
          required={required}
          autoComplete={type === "password" ? "current-password" : "email"}
          className="auth-field__input"
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
        />
        {/* Focus line */}
        <motion.div
          className="auth-field__line"
          animate={{ scaleX: focused ? 1 : 0 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
        />
      </div>
    </motion.div>
  );
}

// ─── AuthForm ─────────────────────────────────────────────────────────────────
export function AuthForm({ mode, action }: AuthFormProps) {
  const [isPending, startTransition] = useTransition();
  const [result, setResult] = useState<{ error?: string; success?: boolean; message?: string } | null>(null);
  const isLogin = mode === "login";

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    setResult(null);
    startTransition(async () => {
      const res = await action(formData);
      setResult(res);
    });
  }

  return (
    <div className="auth-container">
      {/* Glass card */}
      <motion.div
        className="auth-card"
        initial={{ opacity: 0, scale: 0.96, y: 24 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      >
        {/* Header */}
        <motion.div
          className="auth-card__header"
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.5 }}
        >
          {/* Logo */}
          <a href="/" className="auth-logo" aria-label="PromptMaster AI">
            PROMPT<span>MASTER</span>
          </a>
          <p className="auth-card__label mono">
            {isLogin ? "// auth.signin" : "// auth.register"}
          </p>
          <h1 className="auth-card__title">
            {isLogin ? "Welcome back" : "Create account"}
          </h1>
          <p className="auth-card__subtitle">
            {isLogin
              ? "Sign in to access your prompt workspace."
              : "Start engineering perfect AI prompts today."}
          </p>
        </motion.div>

        {/* Form */}
        <form onSubmit={handleSubmit} noValidate>
          <motion.div
            className="auth-fields"
            variants={container}
            initial="hidden"
            animate="show"
          >
            <AuthInput
              id="email"
              name="email"
              type="email"
              label="Email"
              placeholder="you@domain.com"
            />
            <AuthInput
              id="password"
              name="password"
              type="password"
              label={isLogin ? "Password" : "Create password"}
              placeholder={isLogin ? "••••••••" : "Min. 8 characters"}
            />

            {/* Feedback messages */}
            <AnimatePresence mode="wait">
              {result?.error && (
                <motion.div
                  key="error"
                  className="auth-alert auth-alert--error"
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.25 }}
                  role="alert"
                >
                  <span aria-hidden="true">⚠</span>
                  {result.error}
                </motion.div>
              )}
              {result?.success && result.message && (
                <motion.div
                  key="success"
                  className="auth-alert auth-alert--success"
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.25 }}
                  role="status"
                >
                  <span aria-hidden="true">✓</span>
                  {result.message}
                </motion.div>
              )}
            </AnimatePresence>

            {/* CTA Button */}
            <motion.div variants={item}>
              <motion.button
                type="submit"
                disabled={isPending}
                className="auth-btn"
                whileHover={{ scale: isPending ? 1 : 1.02 }}
                whileTap={{ scale: isPending ? 1 : 0.97 }}
                transition={{ type: "spring", stiffness: 500, damping: 30 }}
              >
                {isPending ? (
                  <span className="auth-btn__spinner" aria-label="Loading" />
                ) : (
                  <>
                    <span>{isLogin ? "Sign In" : "Create Account"}</span>
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M5 12h14M12 5l7 7-7 7" />
                    </svg>
                  </>
                )}
              </motion.button>
            </motion.div>
          </motion.div>
        </form>

        {/* Footer link */}
        <motion.p
          className="auth-card__switch"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.4 }}
        >
          {isLogin ? (
            <>
              Don&apos;t have an account?{" "}
              <Link href="/register" className="auth-link">
                Create one
              </Link>
            </>
          ) : (
            <>
              Already have an account?{" "}
              <Link href="/login" className="auth-link">
                Sign in
              </Link>
            </>
          )}
        </motion.p>
      </motion.div>
    </div>
  );
}
