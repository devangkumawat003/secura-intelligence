import "server-only";
import { createOpenAICompatible } from "@ai-sdk/openai-compatible";
import { embedMany } from "ai";
import { serverEnv } from "@/shared/server-env";

/**
 * Embeddings for the search index (owner decision 22): an OpenAI-compatible /v1/embeddings endpoint, local Ollama
 * (bge-m3, 1024 dimensions) by default. Unlike the chat model, a local address is allowed in production: the
 * embedder is our own self-hosted model (no third-party plan terms). Unset = the index is full-text only.
 */
export type EmbedConfig = { baseURL: string; model: string; apiKey: string | null };

export function embedConfig(): EmbedConfig | null {
  const baseURL = serverEnv.EMBED_BASE_URL;
  const model = serverEnv.EMBED_MODEL;
  if (!baseURL || !model) return null;
  return { baseURL, model, apiKey: serverEnv.EMBED_API_KEY ?? null };
}

export const EMBED_DIMENSIONS = 1024;
const BATCH = 32;

/**
 * Embeds texts in batches; throws when the embedder is down or answers with the wrong size. The indexer keeps the
 * default 2 retries; a search query passes `{ maxRetries: 0, timeoutMs }` so a stopped Ollama costs one refused
 * connection, not the SDK's 2 s + 4 s backoff on every Researcher search (19 Nov 2026).
 */
export async function embedTexts(config: EmbedConfig, texts: string[], opts: { maxRetries?: number; timeoutMs?: number } = {}): Promise<number[][]> {
  if (texts.length === 0) return [];
  const provider = createOpenAICompatible({ name: "embed", baseURL: config.baseURL, apiKey: config.apiKey ?? "local" });
  const model = provider.embeddingModel(config.model);
  const out: number[][] = [];
  for (let i = 0; i < texts.length; i += BATCH) {
    const { embeddings } = await embedMany({
      model,
      values: texts.slice(i, i + BATCH),
      maxRetries: opts.maxRetries ?? 2,
      ...(opts.timeoutMs ? { abortSignal: AbortSignal.timeout(opts.timeoutMs) } : {}),
    });
    for (const e of embeddings) {
      if (e.length !== EMBED_DIMENSIONS) throw new Error(`The embedder answered ${e.length} dimensions, the index needs ${EMBED_DIMENSIONS} (model ${config.model}).`);
      out.push(e);
    }
  }
  return out;
}

/** pgvector's text form. */
export const toVector = (e: number[]): string => `[${e.join(",")}]`;
