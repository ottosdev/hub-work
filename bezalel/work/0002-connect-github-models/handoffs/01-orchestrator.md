---
demand: 0002-connect-github-models
from: orchestrator
to: analyst
mode:
created: 2026-11-28
updated: 2026-11-28
tasks_done: []
tasks_open: []
verdict: approved
---

# Handoff 01 · orchestrator → analyst

## O que foi feito
- Triagem da demanda change para ligar o GitHub Models real e entregar o tutorial: [request.md](../request.md).
- Ler primeiro: [prd.md](../../../knowledge/modules/copilot/prd.md) (COP-R03, R04, R05, R07, R08, MSG01, MSG02, RL05, RL06, RL08, RL09) e [as-is.md](../../../knowledge/modules/copilot/as-is.md). Spec e decisões de referência: [0001](../../0001-copilot-prd/).

## O que não foi feito
- Editar, apagar e ler atividades: estão na demanda [0003](../../0003-copilot-edit-delete-prd/request.md), porque o PRD aprovado põe isso fora do escopo.
- A question sobre Business/Enterprise ainda não foi aberta.

## Perguntas em aberto
- Onde fica o tutorial: README, `.env.example` ou os dois? Sugestão: uma seção no README e o `.env.example` com as variáveis vazias.
- "Colocar a mensagem lá no código no Env": o usuário quer um comentário no `.env.example` apontando para o tutorial? Sugestão: confirmar no gate da spec.

## Riscos e pedidos fora da pasta da demanda
- O provedor GitHub não tem nenhum teste [inferred] (as-is.md).
- O tutorial não pode trazer nenhum token real [inferred].

## Veredito
- approved: o PRD do copilot está aprovado e cobre a integração. O tutorial entra como entrega desta demanda.
