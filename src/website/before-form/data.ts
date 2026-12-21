export type Concept = 'fieldnotes' | 'light-table' | 'viewfinder';
export type Direction = { name: string; line: string; rationale: string; colors: string[]; type: string; image: string; layout: string; motion: string };
export const idea = 'A plant shop for people who come alive after work. Open late in Melbourne, with thoughtful plants, small workshops and a place to slow down.';
export const questions = [
  { label: 'Who should feel at home here?', answer: 'City renters and curious beginners, aged 25–40. They want plants without the pressure to be experts.' },
  { label: 'What should visitors do first?', answer: 'Explore the plants, then find opening hours and book a small evening workshop.' },
  { label: 'What are the boundaries?', answer: 'A small launch budget. Mobile first. No checkout yet. Clear plant care advice, accessible contrast and calm motion.' },
];
export const directions: Direction[] = [
  { name: 'Quiet Growth', line: 'A little room to grow.', rationale: 'Make plant care feel like a welcome ritual. Botanical forms and generous space lower the barrier for first-time plant owners.', colors: ['#173D32', '#E4E8D5', '#C7D4A1', '#F8F5EB'], type: 'Georgia + Arial', image: 'Original botanical silhouettes; close crops, natural shadows and tactile paper.', layout: 'Asymmetric editorial grid. Large plant portraits, short care notes and generous margins.', motion: 'Slow reveals on request. No parallax or continuous movement.' },
  { name: 'Night Garden', line: 'Stay out. Grow something.', rationale: 'Own the late-night opening. Electric blue and oversized type turn a plant shop into a cultural destination for the after-work crowd.', colors: ['#182442', '#B7C7F2', '#F5AB76', '#EDF0F8'], type: 'Arial Black + monospace', image: 'Original cut-paper leaves against blue fields; sharp framing inspired by evening light.', layout: 'Poster-like full-width sections. Opening hours and workshop bookings stay prominent.', motion: 'Crisp page changes and short hover shifts. Static equivalents for reduced motion.' },
  { name: 'Common Ground', line: 'Good plants. Better company.', rationale: 'Put the neighbourhood first. Friendly lettering and practical information make workshops feel welcoming rather than exclusive.', colors: ['#6B3025', '#EEC7A5', '#F5E55E', '#FFF9EE'], type: 'Trebuchet MS + Georgia', image: 'Original graphic sun and leaf studies; warm, informal compositions with room for people.', layout: 'Modular noticeboard. Workshop dates, care tips and local stories share equal space.', motion: 'Small tactile button feedback. No autoplay or decorative looping.' },
];
export const concepts: { id: Concept; name: string; subtitle: string; description: string }[] = [
  { id: 'fieldnotes', name: 'Fieldnotes', subtitle: 'Think on paper.', description: 'An editorial notebook. Move through a clear sequence, annotate your thinking and build a considered brief.' },
  { id: 'light-table', name: 'Light Table', subtitle: 'See the possibilities.', description: 'A working surface for visual thinkers. Keep the brief, three boards and decisions together, side by side.' },
  { id: 'viewfinder', name: 'Viewfinder', subtitle: 'Give each idea the room.', description: 'A focused creative screening. Answer one question at a time, inspect one direction at a time, then make the call.' },
];
export type Version = { direction: number; tone: string; feedback: string; palette: string; typography: string };
export function makeBrief(project: string, brief: string, answers: string[], version: Version) {
  const d = directions[version.direction];
  return `# ${project || 'Untitled project'} — Creative brief\n\nPurpose: ${brief}\n\nDiscovery\n${questions.map((q, i) => `${q.label}\n${answers[i]}`).join('\n\n')}\n\nDirection: ${d.name}\nRationale: ${d.rationale}\nPalette: ${version.palette === 'Original' ? d.colors.join(', ') : '#173D32, #E4E8D5, #F8F5EB (muted alternative)'}\nTypography: ${version.typography === 'Original' ? d.type : version.typography}\nImage direction: ${d.image}\nLayout: ${d.layout}\nMotion: ${d.motion}\nTone: ${version.tone}\nFeedback: ${version.feedback || 'Keep the original direction.'}\n\nImplementation prompt\nBuild a responsive React and TypeScript prototype using the existing design system. Follow this brief, preserve keyboard access and visible focus, respect reduced motion, and use licensed assets. Prioritise opening hours and workshop booking. Do not add checkout or a live AI service. Human approval is required before production.\n\nSource: deterministic demo AI. Human review pending.`;
}
