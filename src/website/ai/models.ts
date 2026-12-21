// Public, dated model metadata; no credentials or environment access belong here.
// Official catalogue, pricing and structured output docs verified 2026-12-18.
export const MODELS = {
  'claude-haiku-5-5': { label: 'Claude Haiku 5.5', description: 'Fast, economical exploration. Start here.', input: .10, output: .50, context: 1000000, outputLimit: 128000, inputPolicy: 8192, outputPolicy: 4096 },
  'claude-sonnet-5-5': { label: 'Claude Sonnet 5.5', description: 'Balanced reasoning for detailed creative briefs.', input: 2, output: 10, context: 1000000, outputLimit: 128000, inputPolicy: 12288, outputPolicy: 6144 },
  'claude-opus-5-5': { label: 'Claude Opus 5.5', description: 'Deeper reasoning at a higher estimated cost.', input: 4, output: 20, context: 1000000, outputLimit: 128000, inputPolicy: 16384, outputPolicy: 8192 },
} as const;
export type ModelId = keyof typeof MODELS;
export const DEFAULT_MODEL: ModelId = 'claude-haiku-5-5';
export const isModelId = (v: unknown): v is ModelId => typeof v === 'string' && Object.hasOwn(MODELS, v);
export function estimateUsd(model: ModelId, input: number, output: number) { const rate = MODELS[model]; return Math.ceil((input * rate.input + output * rate.output) * 1000) / 1e9; }
export function modelLimits(model: ModelId, input = 8192, output = 4096) { return { maxInput: Math.min(input, MODELS[model].inputPolicy), maxOutput: Math.min(output, MODELS[model].outputPolicy) }; }
