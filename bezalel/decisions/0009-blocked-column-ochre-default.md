---
decision: 0009-blocked-column-ochre-default
date: 2026-12-02
demand: 0004-task-people-blocked-column
recorded_in: 0004-task-people-blocked-column
modules: [kanban]
status: accepted
superseded_by:
---

# 0009 · A coluna Bloqueada criada pelo sistema é ocre

## Contexto
A spec da demanda 0004 cria a coluna Bloqueada, mas não define a cor. O protótipo perguntou (pergunta 1) e sugeriu ocre. [confirmed] (work/0004-task-people-blocked-column/prototype/index.html; handoff 05)

## Decisão
A Bloqueada criada pelo sistema (quadro novo, migração de quadro existente, seed) usa a cor preset `ochre`. Uma coluna "Bloqueada" que já existia e é aproveitada (AC-21) mantém a cor que tem. O usuário continua podendo recolorir a coluna.

> "Aprovar plano" (usuário, 2026-12-02, aprovação do plano v2)

## Alternativas consideradas
- Outra cor preset (`plum`, `stone`...): `plum` já é a de Revisão; ocre aceita no protótipo.

## Consequências
- `boards.ts`, migration 003 e seed usam `ochre` para a Bloqueada. (spec 0004 PROP-04, AC-01, AC-02)

## Onde se aplica
- work/0004-task-people-blocked-column/plan.md, T-02, T-03, T-04
