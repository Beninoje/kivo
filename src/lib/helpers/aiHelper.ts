import { AIOutput, aiOutputSchema } from "@/utils/schema";
import OpenAI from "openai";

function extractJson(raw: string) {

  // Remove markdown
  let cleaned = raw.replace(/```json|```/g, "").trim();

  // Attempt to isolate JSON object if model adds text before/after
  const firstBrace = cleaned.indexOf("{");
  const lastBrace = cleaned.lastIndexOf("}");

  if (firstBrace !== -1 && lastBrace !== -1) {
    cleaned = cleaned.slice(firstBrace, lastBrace + 1);
  }

  return cleaned;
}

export async function generateValidatedAIOutput(
  openai: OpenAI,
  messages: any[],
  maxRetries = 2
): Promise<AIOutput> {

  let lastBadOutput = "";
  let currentMessages = [...messages];

  for (let attempt = 0; attempt <= maxRetries; attempt++) {

    const completion = await openai.chat.completions.create({
      model: "openai/gpt-4.1-mini",
      temperature: 0,
      max_tokens: 3500,
      response_format: { type: "json_object" },
      messages: currentMessages
    });

    const raw = completion.choices[0]?.message?.content;

    if (!raw) {
      if (attempt === maxRetries) throw new Error("Empty AI response");
      continue;
    }

    try {
      const cleaned = extractJson(raw);
      lastBadOutput = cleaned;

      const parsed = JSON.parse(cleaned);
      const validated = aiOutputSchema.parse(parsed);

      return validated;

    } catch (error: any) {

      if (attempt === maxRetries) {
        console.error("Final Invalid AI Output:\n", lastBadOutput);
        console.error("Validation Error:", error);
        throw new Error("AI output invalid after retries");
      }

      currentMessages = [
        ...currentMessages,
        {
          role: "user",
          content: `
      The JSON you returned is invalid.
      
      Validation Error:
      ${error.message}
      
      Invalid JSON:
      ${lastBadOutput}
      
      You MUST:
      - Include required id fields
      - Follow id format rules exactly
      - Include fitnessProfile
      - Include planName
      - Include calorieGoal
      - Return complete schema
      
      Return ONLY corrected JSON.
      `
        }
      ]
    }
  }

  throw new Error("Unexpected AI validation failure");
}
