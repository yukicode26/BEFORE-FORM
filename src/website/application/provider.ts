import type { CreativeProvider } from '../fieldnotes-refined/domain';
import type { UsageEvent } from './model';

export function trackMockUsage(provider: CreativeProvider, record: (event: UsageEvent) => void): CreativeProvider {
  return {
    async propose(request, signal) {
      const startedAt = new Date().toISOString();
      let outcome: UsageEvent['outcome'] = 'failure';
      try {
        const response = await provider.propose(request, signal);
        if (signal.aborted) throw new Error('Generation cancelled.');
        outcome = 'success';
        return response;
      } finally {
        if (signal.aborted) outcome = 'cancelled';
        record({ id: crypto.randomUUID(), provider: 'mock', outcome, startedAt, finishedAt: new Date().toISOString(), inputTokens: null, outputTokens: null, cost: null });
      }
    },
  };
}
