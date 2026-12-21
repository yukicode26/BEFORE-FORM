# Stage 8 preparation findings

Evidence is from one **agent-operated** isolated Chromium walkthrough, not an unassisted human study. Inputs were provisional test assumptions. Four views at two widths (eight scans) passed axe/overflow checks; that does not establish ease of use, satisfaction or creative quality. No human task times or ratings have been collected.

## Observed friction and limitations

| ID | Evidence / reproduction | Impact on Project 10 | Classification / follow-up |
| --- | --- | --- | --- |
| F1 | O1: create a non-sample Experimental Website → Studio still shows Quiet Growth, AFTER HOURS and plant copy; answers are blank. Also observed in the real new notebook. [Screenshot](evidence/new-project-studio-1440.png) | Sample visual content can look like project-specific work before the person enters an idea. | Reproduced behavior; effect on human trust is a hypothesis. V2-01. |
| F2 | O2: enter an idea in Brief → Save → must also answer all three discovery questions. Editor reload preserves text but committed idea/history stay empty. [Notice](evidence/brief-save-blocked-1440.png) | Ambiguous “Saved on this device” vs “saved creative context”; early vague ideas cannot be committed independently. | Reproduced friction; no data loss observed. V2-02. |
| F3 | O3: Experimental Website brief → Generate → Quiet Growth, Night Garden, Common Ground, with plant-shop content. O5: request removal of plant theme → deterministic refinement does not interpret feedback. [Results](evidence/project10-mock-results-375.png) | Mock can rehearse controls but cannot validate meaningful Project 10 creative direction or feedback responsiveness. | Known Mock boundary, not a failed Live call. Creative-quality gate blocked. V2-03. |
| F4 | O4: after generation, expanded global generation area precedes the workspace. At 1440px it is 1270px tall and task heading starts at y1510; at 375px, 2888px tall and heading y3323 (1000px viewport height). | The current task is several screens below generation content, especially on mobile. | Reproduced geometry; actual search/time cost needs human observation. V2-04. |
| F5 | O6: select 06 Handoff → URL still view=studio → reload → Studio. Project values remain intact. | Returning to a review task or sharing a task URL can lose place. | Reproduced navigation defect, not lost history. V2-05. |
| F6 | Source/UI review: Studio offers approval/lock and source-based Remix selection, not free editing of colour/font/art/layout/motion values. | Under no-paid constraints, a person cannot author a relevant Experimental Website direction from scratch through the current UI. | Confirmed capability gap; not a request to add editors now. V2-03. |

## Strengths to preserve

- O3/O5: generation/refinement saved separate proposals without overwriting the working direction.
- O7: no human approval was invented; inappropriate, pending values stayed out of approved output. The walkthrough intentionally did not force an approved handoff.
- O8: complete notebook JSON export/import preserved session, drafts and proposals with an independent restored identity; original project remained intact.
- Partial brief text survived reload; source/history/lock and approval separation remain useful MVP safeguards.

## Questions still requiring real users

- Can the creative director find Project 10 and understand the draft/approved distinction without instructions?
- Does side-by-side comparison help explain **relevant** differences? Sample plant content cannot answer this.
- Which hierarchy, spacing or navigation issue actually interrupts thinking? Is visual dissatisfaction about taste, density or task structure?
- Does the person understand complete project JSON vs developer-handoff JSON without help? Existing labels explain it, but no new participant test confirms comprehension.
- Does the handoff preserve enough creative rationale and uncertainty for another developer? The contract has decisions/provenance/checks, but does not capture a unified human rationale for a mixed direction. Validate need before expanding it (V2-06).

Do not mark a hypothesis validated because the agent finds it plausible. Repeated automated screenshots are not additional participants. Update severity/order after actual Project 10 sessions.
