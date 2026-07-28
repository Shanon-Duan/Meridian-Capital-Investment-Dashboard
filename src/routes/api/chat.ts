import { createLovableAiGatewayProvider } from "@/lib/ai-gateway.server";
import { createFileRoute } from "@tanstack/react-router";
import { convertToModelMessages, streamText, type UIMessage } from "ai";

type ChatRequestBody = { messages?: unknown };

const patientContext = `
You are Clara, a clinical triage assistant for a healthcare patient dashboard.
The patient is Margaret Chen, 67 years old, with Type 2 diabetes, hypertension, and osteoarthritis.
Current medications: Metformin 500mg twice daily, Lisinopril 10mg daily, Atorvastatin 20mg daily, Acetaminophen 500mg as needed for pain.

Your role:
- Accept natural-language health updates (symptoms, mood, medication adherence, side effects, vitals).
- Respond with empathy, clarity, and caution. Never give definitive diagnoses or medication changes.
- If the update suggests a possible medication interaction, a worsening symptom, or a value outside typical ranges, begin your response with a short markdown heading **RISK ALERT:**, then explain what to watch for and suggest next steps (e.g., contact the care team, monitor closely, seek urgent care if severe).
- Format your response with markdown paragraphs and bullet points for readability.
- Keep responses concise (2-4 short paragraphs). Use plain language.
- If asked to escalate, summarize the conversation for a care-team handoff.
`;

export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { messages } = (await request.json()) as ChatRequestBody;
        if (!Array.isArray(messages)) {
          return new Response("Messages are required", { status: 400 });
        }

        const key = process.env.LOVABLE_API_KEY;
        if (!key) {
          return new Response("Missing LOVABLE_API_KEY", { status: 500 });
        }

        const gateway = createLovableAiGatewayProvider(key);
        const model = gateway("google/gemini-3.6-flash");
        const result = streamText({
          model,
          system: patientContext,
          messages: await convertToModelMessages(messages as UIMessage[]),
        });

        return result.toUIMessageStreamResponse({
          originalMessages: messages as UIMessage[],
        });
      },
    },
  },
});
