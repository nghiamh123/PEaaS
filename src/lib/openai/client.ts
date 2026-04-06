import OpenAI from "openai";

// Singleton pattern — reuses the same client across the module lifecycle
let openaiClient: OpenAI | null = null;

export function getOpenAIClient(): OpenAI {
  if (!openaiClient) {
    if (!process.env.OPENAI_API_KEY) {
      throw new Error("OPENAI_API_KEY environment variable is not set.");
    }
    openaiClient = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });
  }
  return openaiClient;
}

// ─── Types ────────────────────────────────────────────────────────────────────

export interface GeneratePromptInput {
  user_idea: string;
  category: string;
  style: string;
}

export interface GeneratePromptOutput {
  result: string;
  model_used: string;
  tokens_used: number;
  prompt_text: string;
}

// ─── Prompt Builder ────────────────────────────────────────────────────────────

/**
 * Constructs the system + user messages for the o1-preview model.
 * o1-preview does NOT support a "system" role — use "user" role for meta-instructions.
 */
function buildMessages(input: GeneratePromptInput): OpenAI.Chat.ChatCompletionMessageParam[] {
  const { user_idea, category, style } = input;

  // o1-preview: system prompt injected as first user message (model constraint)
  const systemInstruction = `You are PromptMaster AI, an expert Prompt Engineer specializing in crafting high-quality, detailed AI prompts.
Your task is to transform a raw user idea into a meticulously engineered prompt optimized for AI image generators, LLMs, or creative tools.

Guidelines:
- Be specific, vivid, and structured in the output prompt.
- Adapt the tone and vocabulary to match the requested style.
- Include sensory details, context, mood, and technical parameters where relevant.
- Format the final prompt clearly, ready to be copied and used directly.
- Do NOT add explanations or preamble — output ONLY the engineered prompt.

Category: ${category}
Requested Style: ${style}`;

  const userMessage = `Transform the following raw idea into a professional, detailed AI prompt:

Idea: "${user_idea}"`;

  return [
    { role: "user", content: `${systemInstruction}\n\n${userMessage}` },
  ];
}

// ─── Core Generation Function ──────────────────────────────────────────────────

export async function generatePromptWithOpenAI(
  input: GeneratePromptInput
): Promise<GeneratePromptOutput> {
  const client = getOpenAIClient();
  const messages = buildMessages(input);

  const MODEL = "o1-preview";

  const response = await client.chat.completions.create({
    model: MODEL,
    messages,
    // o1-preview uses max_completion_tokens instead of max_tokens
    max_completion_tokens: 2000,
  });

  const choice = response.choices[0];
  if (!choice?.message?.content) {
    throw new Error("OpenAI returned an empty response.");
  }

  return {
    result: choice.message.content.trim(),
    model_used: MODEL,
    tokens_used: response.usage?.total_tokens ?? 0,
    prompt_text: `[Category: ${input.category}] [Style: ${input.style}] ${input.user_idea}`,
  };
}
