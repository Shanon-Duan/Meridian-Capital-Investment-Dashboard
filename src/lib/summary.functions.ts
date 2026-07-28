import { createLovableAiGatewayProvider } from "@/lib/ai-gateway.server";
import { createServerFn } from "@tanstack/react-start";
import { generateText, type UIMessage } from "ai";
import { z } from "zod";

const SummarizeInput = z.object({
  messages: z.array(
    z.object({
      role: z.enum(["user", "assistant"]),
      content: z.string(),
    })
  ),
});

export const summarizeForCareTeam = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => SummarizeInput.parse(input))
  .handler(async ({ data }) => {
    const key = process.env.LOVABLE_API_KEY;
    if (!key) throw new Error("Missing LOVABLE_API_KEY");

    const gateway = createLovableAiGatewayProvider(key);
    const model = gateway("google/gemini-3.6-flash");

    const conversation = data.messages
      .map((m) => `${m.role === "user" ? "Patient" : "Assistant"}: ${m.content}`)
      .join("\n\n");

    const prompt = `Summarize the following patient-assistant conversation for a human care team. Include the patient's key concerns, any reported symptoms or medication changes, any risk flags, and a recommended next step. Keep it concise and suitable for a medical record note.\n\n${conversation}`;

    const { text } = await generateText({
      model,
      prompt,
    });

    return { summary: text };
  });
