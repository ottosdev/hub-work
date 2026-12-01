---
demand: 0003-copilot-edit-delete-prd
from: analyst
to: orchestrator
mode: draft
created: 2026-11-28
updated: 2026-11-28
tasks_done: []
tasks_open: []
verdict: warning
---

# Handoff 02 · analyst → orchestrator

## O que foi feito
- Spec v1: [spec.md](../spec.md) (AC-01 a AC-09, checagens do PRD).
- Rascunho no módulo: [prd.md](../../../knowledge/modules/copilot/prd.md) com COP-R09 a R11, COP-RL10 a RL12, COP-RL04 ampliada, `approved: false`; [status.md](../../../knowledge/modules/copilot/status.md) com R09-R11 `pending` e Histórico.
- Decisões propostas: [0006](../../../decisions/0006-copilot-search-edit-tasks.md), [0007](../../../decisions/0007-copilot-delete-confirm-pick-task.md).

## O que não foi feito
- context.md não foi tocado (pergunta 4).
- Kanban: sem PRD, nada mudou.

## Perguntas em aberto
- 1. Texto da confirmação antes de apagar, sugestão: "Apagar API-12 «título»? Responda sim para confirmar."
- 2. Resposta quando nada casa, sugestão: "Não encontrei essa atividade."
- 3. Busca inclui concluídas, sugestão: só abertas, salvo pedido.
- 4. Atualizar context.md:14, sugestão: sim, no gate.

## Riscos e pedidos fora da pasta da demanda
- A demanda 0002 roda em paralelo: se gravar uma decisão, pode colidir com os números 0006/0007. [inferred] (Glob de decisions/ mostrava 0001-0005)
- O status do copilot lista 0001-0005 como proposed, mas 0005 já está accepted. [confirmed] (decisions/0005-real-board-keys.md)
- COP-RL12 é [inferred] a partir do código do kanban; confirmar no gate.

## Veredito
- warning: spec coerente, 4 perguntas abertas a responder ou aceitar no gate.
