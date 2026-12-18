---
version: 1
slug: "src-pages-analyze-tsx"
primary_target: "src/pages/Analyze.tsx"
related_targets: ["src/pages/Rewrite.tsx","src/pages/History.tsx","src/pages/Landing.tsx"]
---

# Analyze workspace surface brief

Scope: signed-in resume analysis workspace, with Rewrite, History, and landing inheriting the same visual system.
Mode: operate.
Audience: job seeker under deadline.
Job: decide what to fix and leave with a sendable PDF.
Proof: real template previews; synthetic report text labeled as illustrative.
Constraints: preserve routes, API shapes, auth, resume/JD behavior, stored data, and light/dark inversion.
Open decisions: none for this surface.

## Direction contract

**THESIS:** A resume review reads like a marked examination script: the verdict is visible, every score has evidence in the margin, and the next action is explicit. It refuses the generic scoring dashboard and the warm paper proof sheet.

**OWN-WORLD:** Ink-blue chrome, cool pale paper surfaces, cobalt selection, vermilion correction marks, blue ruling, margin annotations, and a square correction stamp. Type is Archivo for interface and data with Bitter for report headings; numerals are tabular.

**STORY:** The user sees what survives parsing, what the role is missing, and which fixes matter. They keep or fix each finding, then move to a clean rewrite without re-learning the interface.

**FIRST VIEWPORT:** Ink-blue nav with Analyze active; left intake panel holds PDF and job description; right report holds two fixed score columns, a verdict band, and four annotated findings with Keep/Fix actions. Standard controls throughout.

**FORM:** Examination script marking, seventh grounded candidate. seed:1c6a353c375e0ae8.

**RAISES:** From Split-Flap Board: a changed finding holds its mark until read. From Boarding Pass: report columns stay fixed while values change. From Transit Diagram: analysis-to-rewrite transfer points stay legible without becoming a map.

**FINISH:** "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"
