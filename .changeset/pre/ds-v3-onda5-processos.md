---
"@igrp/igrp-framework-react-design-system": patch
---

Wave 5 of the canvas survey: processes.

- New `IGRPDueIndicator` (due date as text: «Faltam 3 dias», «Vence hoje», «Atrasada 2 dias», «Prazo parado», «Concluída a 08/11»), `IGRPTaskCard` (a process task: unassigned with «Atribuir a mim», mine, someone else's, suspended, done), `IGRPTaskDecision` (BPMN outcomes as radio cards, required reason for some, «Guardar rascunho» / «Concluir tarefa»), `IGRPProcessTimeline` (who decided and when, the current step with `aria-current="step"`) and `IGRPMilestoneStepper` (phases with dates and task counts, late phase as a warning, vertical below 768 px).
- `IGRPMultiStepForm`: focus moves to the step title when the step changes; steps with errors show «!» and «n campos por corrigir» (from the step's `fields` or `stepErrors`); «Continuar» focuses the first invalid field; a compact «Etapa n de m» view below `md`; completed steps are buttons back, also when the header is not navigable; «Anterior» sits on the left; `showTitle` on the steps.
- `IGRPStepperProcess`: each step reads «Etapa n de m:», and completed steps «concluída».
- Catalog: new groups `dueIndicator`, `taskCard`, `processTimeline`, `milestoneStepper`, `taskDecision`; new keys in `stepper`.
