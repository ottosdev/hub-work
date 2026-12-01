---
demand: 0001-copilot-prd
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
- Triagem da demanda knowledge para escrever e aprovar o PRD do módulo copilot: [request.md](../request.md).
- Ler primeiro: [as-is.md](../../../knowledge/modules/copilot/as-is.md) e [status.md](../../../knowledge/modules/copilot/status.md). Não há chunks nem PRD.
- Decisões do usuário de 2026-11-28, registradas em "Mensagens posteriores" do request.md [confirmed]:
  - `GITHUB_TOKEN` fica no `.env`, não no cofre.
  - O provedor real é o GitHub Models gratuito.
  - Quando o limite estoura, aparece a mensagem "limite atingido", sem voltar para o mock.

## O que não foi feito
- As demandas change (ligar o provedor real) e question (Business/Enterprise) ainda não foram abertas: o usuário escolheu começar por esta.

## Perguntas em aberto
- O que fazer com os quadros fixos API/WEB/OPS do mock (mock.ts:29)? Sugestão: perguntar ao usuário.
- O mock declara o modelo "gpt-4o-mini" (mock.ts:45). Isso está certo? Sugestão: perguntar ao usuário.
- O mock continua como padrão (`COPILOT_PROVIDER=mock`) ou passa a ser só para testes? Sugestão: perguntar ao usuário.
- Business/Enterprise (context.md:38) fica como lacuna no PRD até a demanda question.

## Riscos e pedidos fora da pasta da demanda
- O provedor GitHub não tem nenhum teste [inferred] (as-is.md).
- A contagem de tokens é estimada e não vem da API [confirmed] (index.ts:10-11).
- A regra "token no `.env`" convive com a restrição do cofre (chave só em memória). Registrar uma decisão em `bezalel/decisions/` [inferred] (context.md:23).

## Veredito
- warning: o PRD ainda não existe. Esta demanda serve para criá-lo, e o módulo continua sem regras aprovadas até o gate.
