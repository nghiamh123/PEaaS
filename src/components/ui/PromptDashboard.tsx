"use client";

import { useState, useTransition, useId, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { generatePromptAction } from "@/server/ai.actions";

const MAX_CHARS = 600;

const CATEGORIES = [
  { value: "image",    label: "🖼  Image Generation" },
  { value: "text",     label: "✍️  Text / LLM Prompt" },
  { value: "video",    label: "🎬  Video Generation" },
  { value: "audio",    label: "🎵  Audio / Music" },
  { value: "code",     label: "⌨️  Code Generation" },
  { value: "3d",       label: "🧊  3D / Scene" },
];

const STYLES = [
  { value: "cinematic",        label: "Cinematic" },
  { value: "photorealistic",   label: "Photorealistic" },
  { value: "anime",            label: "Anime / Manga" },
  { value: "abstract",         label: "Abstract" },
  { value: "minimalist",       label: "Minimalist" },
  { value: "dark-fantasy",     label: "Dark Fantasy" },
  { value: "cyberpunk",        label: "Cyberpunk" },
  { value: "impressionist",    label: "Impressionist" },
  { value: "studio-ghibli",    label: "Studio Ghibli" },
  { value: "professional",     label: "Professional" },
];

interface ResultData {
  result: string;
  prompt_id: string;
  tokens_used: number;
}

export default function PromptDashboard() {
  const uid = useId();
  const [idea, setIdea]         = useState("");
  const [category, setCategory] = useState("image");
  const [style, setStyle]       = useState("cinematic");
  const [result, setResult]     = useState<ResultData | null>(null);
  const [error, setError]       = useState<{ message: string; code: string } | null>(null);
  const [counterVisible, setCounterVisible] = useState(false);
  const [isPending, startTransition]        = useTransition();
  const counterTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Character counter visibility
  const handleIdeaChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setIdea(e.target.value.slice(0, MAX_CHARS));
    setCounterVisible(true);
    if (counterTimer.current) clearTimeout(counterTimer.current);
    counterTimer.current = setTimeout(() => setCounterVisible(false), 2000);
  }, []);

  const charCount   = idea.length;
  const charPercent = (charCount / MAX_CHARS) * 100;
  const counterClass =
    charPercent >= 100 ? "field__counter field__counter--visible field__counter--max"
    : charPercent >= 80 ? "field__counter field__counter--visible field__counter--warn"
    : counterVisible    ? "field__counter field__counter--visible"
    : "field__counter";

  // Copy to clipboard
  const handleCopy = useCallback(() => {
    if (result?.result) {
      navigator.clipboard.writeText(result.result);
    }
  }, [result]);

  // Form submit
  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setResult(null);

    startTransition(async () => {
      const res = await generatePromptAction({ user_idea: idea, category, style });
      if (res.success) {
        setResult(res.data);
      } else {
        setError({ message: res.error, code: res.code });
      }
    });
  }

  return (
    <div className="terminal" role="main" aria-label="Prompt Generator Dashboard">
      {/* ── Terminal Chrome ── */}
      <div className="terminal__header" aria-hidden="true">
        <div className="terminal__dots">
          <span className="terminal__dot terminal__dot--red" />
          <span className="terminal__dot terminal__dot--amber" />
          <span className="terminal__dot terminal__dot--green" />
        </div>
        <span className="terminal__title">promptmaster — generate.tsx</span>
        <span className="terminal__path">~/workspace/ai-engine</span>
      </div>

      {/* ── Form ── */}
      <form onSubmit={handleSubmit} noValidate>
        <div className="terminal__body">

          {/* Category */}
          <div className="field">
            <label className="field__label" htmlFor={`${uid}-category`}>
              Category
            </label>
            <select
              id={`${uid}-category`}
              className="field__select"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              disabled={isPending}
            >
              {CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>{c.label}</option>
              ))}
            </select>
          </div>

          {/* Style */}
          <div className="field">
            <label className="field__label" htmlFor={`${uid}-style`}>
              Style
            </label>
            <select
              id={`${uid}-style`}
              className="field__select"
              value={style}
              onChange={(e) => setStyle(e.target.value)}
              disabled={isPending}
            >
              {STYLES.map((s) => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
          </div>

          {/* Idea Textarea */}
          <div className="field field--full">
            <label className="field__label" htmlFor={`${uid}-idea`}>
              Your Idea
            </label>
            <textarea
              id={`${uid}-idea`}
              className="field__textarea"
              placeholder="Describe your concept in detail… e.g. 'A lone astronaut discovering an alien ocean at dawn, hyper-detailed environment, volumetric fog'"
              value={idea}
              onChange={handleIdeaChange}
              onFocus={() => setCounterVisible(true)}
              onBlur={() => setTimeout(() => setCounterVisible(false), 1500)}
              disabled={isPending}
              required
              maxLength={MAX_CHARS}
              aria-describedby={`${uid}-counter`}
            />
            <div className="field__footer" aria-live="polite">
              <span id={`${uid}-counter`} className={counterClass} aria-label={`${charCount} of ${MAX_CHARS} characters used`}>
                {charCount} / {MAX_CHARS}
              </span>
            </div>
          </div>
        </div>

        {/* ── Footer ── */}
        <div className="terminal__footer">
          <p className="terminal__status" aria-live="polite">
            {isPending
              ? <><span>●</span> Generating with o1-preview…</>
              : <><span>○</span> Ready — model: <span>o1-preview</span></>
            }
          </p>
          <button
            type="submit"
            className="btn--generate"
            disabled={isPending || !idea.trim()}
            aria-busy={isPending}
          >
            {isPending ? (
              <>
                <span className="spinner" aria-hidden="true" />
                <span>Generating…</span>
              </>
            ) : (
              <>
                <span>Generate Prompt</span>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </>
            )}
          </button>
        </div>
      </form>

      {/* ── Error State ── */}
      <AnimatePresence>
        {error && (
          <motion.div
            key="error"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            style={{ padding: "0 32px 24px" }}
          >
            <div
              className={`alert ${error.code === "SUBSCRIPTION_REQUIRED" ? "alert--upgrade" : "alert--error"}`}
              role="alert"
            >
              <span className="alert__icon" aria-hidden="true">
                {error.code === "SUBSCRIPTION_REQUIRED" ? "⚡" : "⚠️"}
              </span>
              <div>
                <strong style={{ display: "block", marginBottom: 4 }}>
                  {error.code === "SUBSCRIPTION_REQUIRED" ? "Upgrade Required" : "Generation Failed"}
                </strong>
                {error.message}
                {error.code === "SUBSCRIPTION_REQUIRED" && (
                  <a href="/pricing" style={{ display: "inline-block", marginTop: 8, color: "#c4b5fd", textDecoration: "underline", fontSize: 13 }}>
                    View Plans →
                  </a>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Result Panel ── */}
      <AnimatePresence>
        {result && (
          <motion.div
            key="result"
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            style={{ margin: "0 32px 32px" }}
          >
            <div className="result-panel" role="region" aria-label="Generated Prompt Result">
              <div className="result-panel__header">
                <span className="result-panel__label">// output.prompt</span>
                <span className="result-panel__meta">
                  {result.tokens_used.toLocaleString()} tokens · o1-preview
                </span>
              </div>
              <div className="result-panel__body">
                {result.result}
              </div>
              <div className="result-panel__actions">
                <button className="btn btn--ghost" onClick={handleCopy} style={{ fontSize: 12, padding: "6px 14px" }}>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                  </svg>
                  Copy Prompt
                </button>
                <button className="btn btn--ghost" onClick={() => { setResult(null); setIdea(""); }} style={{ fontSize: 12, padding: "6px 14px" }}>
                  Generate Again
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
