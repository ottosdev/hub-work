---
demand: 0003-copilot-edit-delete-prd
from: orchestrator
to: analyst
mode:
created: 2026-11-28
updated: 2026-11-28
tasks_done: []
tasks_open: []
verdict: warning
---

# Handoff 01 · orchestrator → analyst

## O que foi feito
- Triagem da demanda knowledge para mudar o PRD do copilot (editar, apagar e ler atividades): [request.md](../request.md).
- Ler primeiro: [prd.md](../../../knowledge/modules/copilot/prd.md) (COP-R01, COP-R02, COP-RL04, "Fora do escopo") e o as-is.md do kanban.

## O que não foi feito
- O código: a implementação vira uma demanda feature depois que o PRD for aprovado de novo.
- O tutorial: está na demanda [0002](../../0002-connect-github-models/request.md).

## Perguntas em aberto
- Apagar pede confirmação antes? Sugestão: sim, o Copilot pergunta antes de apagar.
- "Ler" é listar ou buscar atividades (por quadro, por prazo) além do resumo do dia? Sugestão: perguntar ao usuário.
- Quais campos o Copilot pode editar? Sugestão: título, prazo, prioridade, quadro e status.
- Como o Copilot escolhe a atividade quando o título é ambíguo? Sugestão: listar as opções e pedir ao usuário que escolha.

## Riscos e pedidos fora da pasta da demanda
- A linha do PRD que vai mudar era [inferred]. Agora há uma resposta [confirmed] do usuário que a contradiz.

## Veredito
- warning: o pedido contradiz o PRD aprovado. Esta demanda muda o PRD, e o gate é do usuário.
