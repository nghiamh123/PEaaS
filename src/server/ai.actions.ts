"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseServerClient, createSupabaseAdminClient } from "@/lib/supabase/server";
import { generatePromptWithOpenAI, type GeneratePromptInput } from "@/lib/openai/client";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface GenerateActionInput {
  user_idea: string;
  category: string;
  style: string;
}

export type GenerateActionResult =
  | { success: true; data: { result: string; prompt_id: string; tokens_used: number } }
  | { success: false; error: string; code: "UNAUTHORIZED" | "SUBSCRIPTION_REQUIRED" | "LIMIT_REACHED" | "AI_ERROR" | "DB_ERROR" };

// ─── Free-tier limit ──────────────────────────────────────────────────────────

/**
 * Free users (role = 'user') get exactly 1 free generation.
 * Subscribers get unlimited. Admins are never counted.
 */
const FREE_TIER_LIMIT = 1;

// ─── Server Action ─────────────────────────────────────────────────────────────

export async function generatePromptAction(
  input: GenerateActionInput
): Promise<GenerateActionResult> {

  // ── Step 1: Validate Input ─────────────────────────────────────────────────
  const { user_idea, category, style } = input;

  if (!user_idea?.trim() || !category?.trim() || !style?.trim()) {
    return {
      success: false,
      error: "All fields (idea, category, style) are required.",
      code: "UNAUTHORIZED",
    };
  }

  // ── Step 2: Verify Supabase Session ───────────────────────────────────────
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error: sessionError,
  } = await supabase.auth.getUser();

  if (sessionError || !user) {
    return {
      success: false,
      error: "You must be logged in to generate prompts.",
      code: "UNAUTHORIZED",
    };
  }

  // ── Step 3: Fetch User Profile (role + generation_count) ──────────────────
  // Use admin client to bypass RLS and reliably read the profile
  const adminSupabase = createSupabaseAdminClient();

  const { data: profile, error: profileError } = await adminSupabase
    .from("profiles")
    .select("id, role, generation_count, subscription_status")
    .eq("id", user.id)
    .single();

  if (profileError || !profile) {
    return {
      success: false,
      error: "Could not retrieve your account profile. Please try again.",
      code: "DB_ERROR",
    };
  }

  const { role, generation_count } = profile;

  // ── Step 4: Enforce Generation Limits ─────────────────────────────────────
  if (role === "user") {
    // Free users: block after FREE_TIER_LIMIT generations
    if (generation_count >= FREE_TIER_LIMIT) {
      return {
        success: false,
        error:
          "You have used your free generation. Upgrade to a subscription plan to continue generating prompts.",
        code: "SUBSCRIPTION_REQUIRED",
      };
    }
  } else if (role === "subscriber") {
    // Subscribers: check subscription is active
    if (profile.subscription_status !== "active") {
      return {
        success: false,
        error:
          "Your subscription is inactive or expired. Please renew your plan.",
        code: "SUBSCRIPTION_REQUIRED",
      };
    }
    // Subscribers have unlimited generations — no count check needed
  }
  // role === "admin" → unrestricted, skip all checks

  // ── Step 5: Call OpenAI ───────────────────────────────────────────────────
  let aiOutput: Awaited<ReturnType<typeof generatePromptWithOpenAI>>;

  try {
    const promptInput: GeneratePromptInput = {
      user_idea: user_idea.trim(),
      category: category.trim(),
      style: style.trim(),
    };
    aiOutput = await generatePromptWithOpenAI(promptInput);
  } catch (err) {
    console.error("[generatePromptAction] OpenAI error:", err);
    return {
      success: false,
      error: "The AI generation failed. Please try again in a moment.",
      code: "AI_ERROR",
    };
  }

  // ── Step 6: Save Result to `prompts` Table ────────────────────────────────
  const { data: savedPrompt, error: insertError } = await adminSupabase
    .from("prompts")
    .insert({
      user_id: user.id,
      prompt_text: aiOutput.prompt_text,
      generated_result: aiOutput.result,
      model_used: aiOutput.model_used,
      tokens_used: aiOutput.tokens_used,
    })
    .select("id")
    .single();

  if (insertError || !savedPrompt) {
    console.error("[generatePromptAction] Insert error:", insertError);
    return {
      success: false,
      error: "Failed to save the generated prompt. Please try again.",
      code: "DB_ERROR",
    };
  }

  // ── Step 7: Decrement generation_count (skip for admins) ──────────────────
  if (role !== "admin") {
    const { error: updateError } = await adminSupabase
      .from("profiles")
      .update({ generation_count: generation_count + 1 })
      .eq("id", user.id);

    if (updateError) {
      // Non-critical: log and continue. The prompt was already saved.
      console.warn("[generatePromptAction] Failed to update generation_count:", updateError);
    }
  }

  // ── Step 8: Revalidate history page cache ─────────────────────────────────
  revalidatePath("/history");

  // ── Step 9: Return Result to Frontend ────────────────────────────────────
  return {
    success: true,
    data: {
      result: aiOutput.result,
      prompt_id: savedPrompt.id,
      tokens_used: aiOutput.tokens_used,
    },
  };
}
