import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient, createSupabaseAdminClient } from "@/lib/supabase/server";
import { generatePromptWithOpenAI, type GeneratePromptInput } from "@/lib/openai/client";

// ─── Free-tier limit (mirrors ai.actions.ts) ──────────────────────────────────
const FREE_TIER_LIMIT = 1;

// ─── POST /api/generate ───────────────────────────────────────────────────────
export async function POST(request: NextRequest) {
  try {
    // ── Step 1: Parse & Validate Request Body ──────────────────────────────
    const body = await request.json().catch(() => null);

    if (!body || !body.user_idea?.trim() || !body.category?.trim() || !body.style?.trim()) {
      return NextResponse.json(
        { success: false, error: "Fields user_idea, category, and style are required.", code: "BAD_REQUEST" },
        { status: 400 }
      );
    }

    const { user_idea, category, style } = body as {
      user_idea: string;
      category: string;
      style: string;
    };

    // ── Step 2: Verify Supabase Session ────────────────────────────────────
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
      error: sessionError,
    } = await supabase.auth.getUser();

    if (sessionError || !user) {
      return NextResponse.json(
        { success: false, error: "Authentication required.", code: "UNAUTHORIZED" },
        { status: 401 }
      );
    }

    // ── Step 3: Fetch User Profile ──────────────────────────────────────────
    const adminSupabase = createSupabaseAdminClient();

    const { data: profile, error: profileError } = await adminSupabase
      .from("profiles")
      .select("id, role, generation_count, subscription_status")
      .eq("id", user.id)
      .single();

    if (profileError || !profile) {
      return NextResponse.json(
        { success: false, error: "Could not retrieve account profile.", code: "DB_ERROR" },
        { status: 500 }
      );
    }

    const { role, generation_count } = profile;

    // ── Step 4: Enforce Limits ──────────────────────────────────────────────
    if (role === "user") {
      if (generation_count >= FREE_TIER_LIMIT) {
        return NextResponse.json(
          {
            success: false,
            error: "Free generation limit reached. Upgrade your plan to continue.",
            code: "SUBSCRIPTION_REQUIRED",
          },
          { status: 403 }
        );
      }
    } else if (role === "subscriber") {
      if (profile.subscription_status !== "active") {
        return NextResponse.json(
          {
            success: false,
            error: "Your subscription is inactive. Please renew your plan.",
            code: "SUBSCRIPTION_REQUIRED",
          },
          { status: 403 }
        );
      }
    }

    // ── Step 5: Call OpenAI ─────────────────────────────────────────────────
    let aiOutput: Awaited<ReturnType<typeof generatePromptWithOpenAI>>;

    try {
      const promptInput: GeneratePromptInput = {
        user_idea: user_idea.trim(),
        category: category.trim(),
        style: style.trim(),
      };
      aiOutput = await generatePromptWithOpenAI(promptInput);
    } catch (err) {
      console.error("[POST /api/generate] OpenAI error:", err);
      return NextResponse.json(
        { success: false, error: "AI generation failed. Please try again.", code: "AI_ERROR" },
        { status: 502 }
      );
    }

    // ── Step 6: Save to `prompts` Table ────────────────────────────────────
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
      console.error("[POST /api/generate] Insert error:", insertError);
      return NextResponse.json(
        { success: false, error: "Failed to save generated prompt.", code: "DB_ERROR" },
        { status: 500 }
      );
    }

    // ── Step 7: Increment generation_count (skip admins) ───────────────────
    if (role !== "admin") {
      const { error: updateError } = await adminSupabase
        .from("profiles")
        .update({ generation_count: generation_count + 1 })
        .eq("id", user.id);

      if (updateError) {
        console.warn("[POST /api/generate] Failed to update generation_count:", updateError);
      }
    }

    // ── Step 8: Return Success Response ────────────────────────────────────
    return NextResponse.json(
      {
        success: true,
        data: {
          result: aiOutput.result,
          prompt_id: savedPrompt.id,
          tokens_used: aiOutput.tokens_used,
        },
      },
      { status: 200 }
    );
  } catch (err) {
    console.error("[POST /api/generate] Unexpected error:", err);
    return NextResponse.json(
      { success: false, error: "An unexpected server error occurred.", code: "SERVER_ERROR" },
      { status: 500 }
    );
  }
}

// Disallow GET on this endpoint
export async function GET() {
  return NextResponse.json({ error: "Method not allowed." }, { status: 405 });
}
