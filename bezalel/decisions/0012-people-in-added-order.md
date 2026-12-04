---
decision: 0012-people-in-added-order
date: 2026-12-02
demand: 0004-task-people-blocked-column
recorded_in: 0004-task-people-blocked-column
modules: [kanban]
status: accepted
superseded_by:
---

# 0012 · Pessoas aparecem na ordem de inclusão

## Contexto
A spec da demanda 0004 diz que o card mostra até 3 pessoas e "+N", mas não diz quais 3 nem em que ordem. O protótipo perguntou (pergunta 5). [confirmed] (spec 0004 PROP-10, AC-23; prototype/index.html; handoff 05)

## Decisão
As pessoas de uma atividade ficam na ordem em que foram adicionadas, no card e na edição. O card mostra as 3 primeiras dessa ordem e "+N" para o resto. A ordem é gravada numa coluna `position` da ligação tarefa ↔ pessoa.

> "Aprovar plano" (usuário, 2026-12-02, aprovação do plano v2)

## Alternativas consideradas
- Ordem alfabética: muda a posição de quem já estava ao incluir alguém.

## Consequências
- `task_people` guarda `position`. (spec 0004 AC-23; decisão 0014)

## Onde se aplica
- work/0004-task-people-blocked-column/plan.md, T-01, T-07, T-11
