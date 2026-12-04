---
decision: 0013-blocked-column-flag-not-name
date: 2026-12-02
demand: 0004-task-people-blocked-column
recorded_in: 0004-task-people-blocked-column
modules: [kanban]
status: accepted
superseded_by:
---

# 0013 · A coluna Bloqueada é reconhecida por uma marca, não pelo nome

## Contexto
O usuário já pode renomear qualquer coluna (PATCH /api/columns/[id]). A spec da demanda 0004 pede que a Bloqueada continue reconhecida mesmo renomeada (PROP-03, AC-22) e que uma coluna "Bloqueada" já existente seja aproveitada (PROP-09, AC-21), com as regras da Q11. [confirmed] (spec 0004; as-is.md "Ações e endpoints")

## Decisão
`columns` ganha `is_blocked` (inteiro 0/1). Cada quadro tem exatamente uma coluna com `is_blocked = 1`; o sistema a reconhece por essa marca, nunca pelo nome. Ao aproveitar uma coluna existente: só conta coluna não concluída cujo nome, sem espaços nas pontas e ignorando maiúsculas/minúsculas, é "bloqueada"; havendo mais de uma, a primeira pela posição; se a única for a concluída, cria-se uma Bloqueada nova antes dela.

> "Aprovar plano" (usuário, 2026-12-02, aprovação do plano v2)

## Alternativas consideradas
- Reconhecer pelo nome: renomear quebraria a regra (spec 0004 "Riscos").
- Guardar o id da Bloqueada em `boards`: liga duas tabelas sem ganho; a marca segue o padrão de `is_done`.

## Consequências
- Futuras regras sobre Bloqueada (diário, Copilot) devem ler a marca. (spec 0004 PROP-03, PROP-09)

## Onde se aplica
- work/0004-task-people-blocked-column/plan.md, T-01, T-02, T-03, T-05
