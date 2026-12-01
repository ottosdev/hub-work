---
demand: 0002-connect-github-models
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
- Spec v1 escrita: [spec.md](../spec.md) (AC-01 a AC-16). Base: prd.md do copilot (aprovado), as-is.md, decisões 0001-0004, mensagens de 2026-11-28 em [request.md](../request.md).
- Sugestão 5 aceita registrada: tutorial no README e comentário curto no `.env.example`.

## O que não foi feito
- prd.md não foi tocado (demanda 0003 o altera em paralelo).
- Editar, apagar, buscar e Business/Enterprise ficaram em Fora do escopo.

## Perguntas em aberto
- 1. `COPILOT_PROVIDER=mock` fora dos testes, sugestão: só aceito com `NODE_ENV=test`.
- 2. Texto para falha de rede/timeout 30 s (AC-16 é gap), sugestão: "Não foi possível falar com o GitHub Models. Tente de novo."
- 3. Tutorial com token fine-grained e `COPILOT_MODEL` opcional; texto do comentário do `.env.example`, sugestão na spec.

## Riscos e pedidos fora da pasta da demanda
- Hoje `GitHubModelsProvider` lança erro sem token (github.ts:39) e o padrão é `mock` (index.ts:14): conflita com COP-R08/COP-RL08 [confirmed] (código).
- README.md:81 cita mock e custo em US$, contra COP-RL08 e COP-R07 [confirmed].
- Provedor GitHub sem testes; os testes devem simular a API, sem rede [inferred] (as-is.md "Testes").
- Os passos no site do GitHub vêm de conhecimento geral, não de fonte do projeto: o usuário deve conferir [inferred].
- Se a 0003 aprovar novos requisitos (editar/apagar/buscar), o tutorial e os ACs desta spec não os cobrem.

## Veredito
- warning: spec coerente; 3 perguntas abertas, AC-16 depende da pergunta 2.
