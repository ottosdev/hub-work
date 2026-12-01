---
demand: 0002-connect-github-models
from: analyst
to: orchestrator
mode: revise
created: 2026-11-28
updated: 2026-11-28
tasks_done: []
tasks_open: []
verdict: approved
---

# Handoff 03 · analyst → orchestrator

## O que foi feito
- Spec v2: [spec.md](../spec.md). Resposta "Aceito todas" (2026-11-28) registrada; perguntas 1-3 fechadas.
- AC-16 virou confirmed com COP-MSG03 "Não foi possível falar com o GitHub Models. Tente de novo."; novo AC-17 (mock só com `NODE_ENV=test`); AC-13 e AC-14 confirmados (token fine-grained Models: Read-only, `COPILOT_MODEL` opcional, texto do comentário).

## Riscos e pedidos fora da pasta da demanda
- COP-MSG03 e a regra do `NODE_ENV=test` não estão no PRD do copilot: precisam entrar por uma demanda knowledge (não editei o prd.md, a 0003 o altera). Decisões, se forem registradas, a partir de 0008.
- Os riscos do handoff 02 continuam (github.ts:39, index.ts:14, README.md:81, sem testes do provedor GitHub).

## Veredito
- approved: sem perguntas abertas; pronta para o gate do usuário.
