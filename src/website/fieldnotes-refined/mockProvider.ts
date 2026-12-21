import { elements, sources, type CreativeProvider, type Decisions } from './domain';

export function createMockProvider(fail = false, availableSources = sources): CreativeProvider {
  return {
    async propose(request, signal) {
      await new Promise<void>((resolve, reject) => {
        const abort = () => { clearTimeout(timer); reject(new Error('Generation cancelled. Your draft is unchanged.')); };
        const timer = setTimeout(() => { signal.removeEventListener('abort', abort); resolve(); }, 650);
        if (signal.aborted) abort();
        else signal.addEventListener('abort', abort, { once: true });
      });
      if (fail) throw new Error('Simulated provider failure. Your draft is safe. Turn off “Simulate provider error” and try again.');
      const candidate = {} as Decisions;
      for (const key of elements) {
        const index = availableSources.findIndex(s => s.name === request.decisions[key].source);
        Object.assign(candidate, { [key]: structuredClone(availableSources[(index + 1 + availableSources.length) % availableSources.length].decisions[key]) });
      }
      return candidate;
    },
  };
}
