import { elements, labels, valueText, type Session } from './domain';
import { questions } from '../before-form/data';

export function createHandoff(session: Session) {
  const { project, decisions, approvals, locks, note } = session.current;
  const pending = elements.filter(k => !approvals[k]);
  const last = session.history.at(-1)!;
  const tokens: Record<string, unknown> = {
    spacing: { unit: '4px', section: 'clamp(24px, 5vw, 64px)', gutter: '16px on phones; 24px on tablets; 32px on desktop' },
    accessibility: { focus: '2px solid currentColor, offset 4px', minimumTarget: '44px', reducedMotion: 'Remove decorative animation; keep all content and actions available.' },
  };
  if (approvals.palette) {
    const [ink, surface, accent, background] = decisions.palette.value;
    tokens.color = { ink, surface, accent, background, roleNote: 'Candidate roles. Measure final text, control and focus contrast before use; do not assume accent is safe for text.' };
  }
  if (approvals.typography) tokens.font = decisions.typography.value;
  const approvalEvidence = session.history.filter(r => r.kind === 'approval').map(r => `- v${r.id}: ${r.summary} (${r.at})`).join('\n') || '- No decisions approved yet.';
  return {
    ready: pending.length === 0,
    text: `# ${project.name} — Developer handoff\n\nStatus: ${pending.length ? `REVIEW REQUIRED. Pending: ${pending.map(k => labels[k]).join(', ')}. Do not implement yet.` : 'CURRENT DECISIONS APPROVED IN PROTOTYPE. Human production approval is still required.'}\nRevision: v${last.id}\nAI provider: deterministic local mock. No live AI is connected.\n\n## Project purpose\n${project.idea}\n\n## Audience, goals and constraints\n${questions.map((q, i) => `${q.label}\n${project.answers[i]}`).join('\n\n')}\n\n## Approved design decisions\n${elements.filter(k => approvals[k]).map(k => `### ${labels[k]}\n${valueText(decisions[k])}\nSource: ${decisions[k].source}. ${locks[k] ? 'Locked: preserve exactly during regeneration.' : 'Unlocked for future exploration; changes require review.'}`).join('\n\n') || 'No creative decisions approved. Draft values intentionally withheld.'}\n\n## Design tokens\n${JSON.stringify(tokens, null, 2)}\nSpacing and accessibility values above are prototype implementation requirements, not AI-selected creative choices.\n\n## Layout requirements\n${approvals.layout ? decisions.layout.value : 'Pending human layout approval.'}\nMobile-first. Verify 320, 375, 768, 1024 and 1440px. No document overflow. Keep opening hours, plant care and workshop actions easy to find. Do not add checkout.\n\n## Interaction requirements\n${approvals.motion ? decisions.motion.value : 'Pending human motion approval.'}\nSemantic HTML, keyboard navigation, visible focus, labelled inputs and announced loading/error/success states. Preserve input on failure. Respect prefers-reduced-motion. Do not autoplay motion.\n\n## Human feedback\n${note || 'No additional feedback.'}\n\n## Approval record\n${approvalEvidence}\nOnly the current approved values above are authorised by these prototype decisions. Older approvals are historical; restoration clears current approvals.\n\n## Coding agent instructions\nUse React, TypeScript, Vite, Tailwind CSS v4 and existing design-system primitives through their public entry point. Keep domain logic separate from UI. Preserve shared component APIs, keyboard behaviour and all prior prototypes. Use original or licensed assets and English code comments. Never expose credentials. Do not connect an AI API, install packages, commit, push or deploy without human approval.\nFuture AI integration must use a server-side provider adapter implementing the documented provider contract. Validate responses and enforce locks in application logic after every proposal. Keep secrets on the server.\nRun lint, TypeScript, logic/interaction tests, production and Storybook builds, cross-browser responsive and accessibility checks. Report limitations before requesting production approval.\n`,
  };
}
