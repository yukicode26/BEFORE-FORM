import { describe, expect, it } from 'vitest';
import { directions, makeBrief, questions } from './data';
describe('creative brief handoff', () => {
  it('includes human edits, discovery, visual decisions and implementation boundaries', () => {
    const result = makeBrief('Test shop', 'A late shop', questions.map(q => q.answer), { direction: 1, tone: 'Bold', feedback: 'Less motion', palette: 'Muted alternative', typography: 'Georgia + Arial' });
    for (const value of ['Test shop', 'A late shop', directions[1].name, 'Less motion', 'Georgia + Arial', '#173D32', 'No checkout', 'Human approval']) expect(result).toContain(value);
    expect(result).not.toContain(directions[1].colors.join(', '));
  });
});
