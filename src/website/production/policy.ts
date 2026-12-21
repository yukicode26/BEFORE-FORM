// Public builds are complete offline Mock demos. Live remains local-development only.
export const localAiEnabled = !import.meta.env.PROD;
export function requireLocalAi() {
  if (!localAiEnabled) throw new Error('This public demo uses Mock Mode only. No API connection is available.');
}
