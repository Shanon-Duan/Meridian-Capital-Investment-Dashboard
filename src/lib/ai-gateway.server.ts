import { createOpenAICompatible } from "@ai-sdk/openai-compatible";

/**
 * Creates a Lovable AI Gateway provider for AI SDK calls.
 * The provider is safe to instantiate inside server handlers only.
 */
export function createLovableAiGatewayProvider(apiKey: string) {
  return createOpenAICompatible({
    name: "lovable-ai-gateway",
    baseURL: "https://ai.gateway.lovable.dev/v1",
    headers: {
      "Lovable-API-Key": apiKey,
    },
  });
}
