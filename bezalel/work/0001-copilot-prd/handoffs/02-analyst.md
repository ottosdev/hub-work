---
demand: 0001-copilot-prd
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
- Spec v1: [spec.md](../spec.md) (AC-01 a AC-08).
- Rascunho do PRD: [prd.md](../../../knowledge/modules/copilot/prd.md) (COP-R01 a R08, COP-RL01 a RL06, 7 lacunas).
- Status alinhado: [status.md](../../../knowledge/modules/copilot/status.md); index.md do módulo linka o PRD.
- Decisões propostas: [0001](../../../decisions/0001-github-token-in-env.md), [0002](../../../decisions/0002-limit-reached-no-mock-fallback.md).

## O que não foi feito
- context.md não foi alterado; a lacuna Business/Enterprise (linha 38) fica para a demanda question.

## Perguntas em aberto
- 6 perguntas na spec (quadros, papel do mock, modelo do mock, texto do limite, token ausente, custo), cada uma com sugestão.

## Riscos e pedidos fora da pasta da demanda
- O risco da triagem "contagem estimada" vale só para o mock: o provedor GitHub já soma o uso devolvido pela API [confirmed] (src/server/copilot/github.ts:67; index.ts:47-48).
- `GET /api/copilot` chama `getProvider()`; sem `GITHUB_TOKEN` com `COPILOT_PROVIDER=github`, a janela recebe erro [inferred] (route.ts:10; github.ts:39).
- Provedor GitHub sem teste [inferred] (as-is.md).

## Veredito
- warning: spec e PRD fazem sentido; 6 perguntas abertas a responder ou aceitar no gate.
