import { env } from 'node:process';
import { MODELS, modelLimits, type ModelId } from '../src/website/ai/models.ts';
export { MODELS, estimateUsd } from '../src/website/ai/models.ts';
export type Config = ReturnType<typeof readConfig>;
export function readConfig(values: Record<string, string | undefined> = env) {
  function integer(key: string, fallback: number, min: number, max: number) {
    const n = Number(values[key] ?? fallback);
    if (!Number.isInteger(n) || n < min || n > max) throw new Error(`Invalid server setting: ${key}.`);
    return n;
  }
  const model = values.BEFORE_FORM_MODEL ?? 'claude-haiku-5-5';
  if (!Object.hasOwn(MODELS, model)) throw new Error('Choose a documented model from server/config.ts.');
  const budgetUsd = Number(values.BEFORE_FORM_BUDGET_USD ?? '0.05');
  if (!Number.isFinite(budgetUsd) || budgetUsd <= 0 || budgetUsd > 10) throw new Error('Budget must be between 0 and 10 USD.');
  const enabled = values.BEFORE_FORM_LIVE_ENABLED === 'true';
  const apiKey = values.ANTHROPIC_API_KEY?.trim() ?? '';
  return { enabled, apiKey, ready: enabled && !!apiKey && !apiKey.includes('placeholder'), model: model as keyof typeof MODELS,
    port: integer('BEFORE_FORM_PORT', 8787, 1024, 65535),
    maxInput: integer('BEFORE_FORM_MAX_INPUT_TOKENS', 8192, 2048, 32000),
    maxOutput: integer('BEFORE_FORM_MAX_OUTPUT_TOKENS', 4096, 512, 8192),
    maxRequests: integer('BEFORE_FORM_MAX_REQUESTS', 1, 1, 100),
    concurrency: integer('BEFORE_FORM_MAX_CONCURRENT', 1, 1, 3),
    requestsPerMinute: integer('BEFORE_FORM_REQUESTS_PER_MINUTE', 3, 1, 10),
    timeoutMs: integer('BEFORE_FORM_TIMEOUT_MS', 60000, 1000, 120000),
    budgetUsd,
  };
}
export function forModel(config: Config, model: ModelId): Config { return { ...config, model, ...modelLimits(model, config.maxInput, config.maxOutput) }; }
