"use client";

/**
 * Example: How to call the generatePromptAction Server Action from the
 * Generate page (app/(dashboard)/generate/page.tsx).
 *
 * This is a reference snippet — adapt to your actual form component.
 */

import { useState, useTransition } from "react";
import { generatePromptAction } from "@/server/ai.actions";

export function GenerateForm() {
  const [idea, setIdea] = useState("");
  const [category, setCategory] = useState("image");
  const [style, setStyle] = useState("cinematic");
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setResult(null);

    startTransition(async () => {
      const response = await generatePromptAction({
        user_idea: idea,
        category,
        style,
      });

      if (response.success) {
        setResult(response.data.result);
      } else {
        setError(response.error);

        // Handle specific error codes
        if (response.code === "SUBSCRIPTION_REQUIRED") {
          // TODO: Show upgrade modal / redirect to /pricing
          console.warn("User needs to subscribe.");
        }
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <textarea
        value={idea}
        onChange={(e) => setIdea(e.target.value)}
        placeholder="Describe your idea..."
        className="w-full rounded-lg border p-3"
        rows={4}
        required
      />

      <select value={category} onChange={(e) => setCategory(e.target.value)}>
        <option value="image">Image Generation</option>
        <option value="text">Text / LLM</option>
        <option value="video">Video</option>
      </select>

      <select value={style} onChange={(e) => setStyle(e.target.value)}>
        <option value="cinematic">Cinematic</option>
        <option value="photorealistic">Photorealistic</option>
        <option value="anime">Anime</option>
        <option value="minimalist">Minimalist</option>
        <option value="abstract">Abstract</option>
      </select>

      <button type="submit" disabled={isPending}>
        {isPending ? "Generating..." : "Generate Prompt"}
      </button>

      {error && (
        <div className="rounded-lg bg-red-50 p-4 text-red-700">
          <p>{error}</p>
        </div>
      )}

      {result && (
        <div className="rounded-lg bg-green-50 p-4">
          <h3 className="font-semibold">Generated Prompt:</h3>
          <p className="mt-2 whitespace-pre-wrap font-mono text-sm">{result}</p>
          <button
            type="button"
            onClick={() => navigator.clipboard.writeText(result)}
            className="mt-2 text-xs text-blue-600 underline"
          >
            Copy to clipboard
          </button>
        </div>
      )}
    </form>
  );
}
