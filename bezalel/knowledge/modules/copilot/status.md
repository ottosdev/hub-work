---
module: copilot
name: Copilot
state: in-progress
updated: 2026-11-28
---

# Copilot: status

## Requisitos

| Id | Situação | Evidência |
|---|---|---|
| COP-R01 | pending | [inferred] mock já cria atividade, com teste (as-is.md "Testes"); provedor real sem teste |
| COP-R02 | pending | [inferred] mock já lê o resumo, com teste (as-is.md "Testes"); provedor real sem teste |
| COP-R03 | pending | [inferred] GitHubModelsProvider existe, mas não é o padrão e não tem teste (as-is.md) |
| COP-R04 | pending | [inferred] o provedor já lê `GITHUB_TOKEN` do ambiente (as-is.md); sem teste |
| COP-R05 | pending | [inferred] o código já trata o 429, mas com outro texto (as-is.md); sem teste |
| COP-R06 | pending | [inferred] `GET /api/copilot` devolve mensagens (as-is.md); sem verificação por demanda |
| COP-R07 | pending | [inferred] uso e `/api/copilot/usage` existem (as-is.md); sem verificação por demanda |
| COP-R08 | pending | [inferred] hoje, sem token, `GET /api/copilot` dá erro (as-is.md) |
| COP-R09 | pending | [inferred] requisito novo da demanda 0003; o Copilot só lê o resumo do dia hoje (as-is.md) |
| COP-R10 | pending | [inferred] requisito novo da demanda 0003; o Kanban já tem `PATCH /api/tasks/[id]` (kanban/as-is.md) |
| COP-R11 | pending | [inferred] requisito novo da demanda 0003; o Kanban já tem `DELETE /api/tasks/[id]` (kanban/as-is.md) |

## O que existe
- Janela do Copilot; `/api/copilot` e `/usage`; MockProvider e GitHubModelsProvider; tabelas copilot_usage e copilot_messages; 2 testes.
- Detalhes em [as-is.md](as-is.md).

## Decisões tomadas
- [0001 · token do GitHub Models no `.env`](../../../decisions/0001-github-token-in-env.md) (accepted)
- [0002 · limite atingido sem voltar para o mock](../../../decisions/0002-limit-reached-no-mock-fallback.md) (accepted)
- [0003 · GitHub Models padrão, mock só nos testes](../../../decisions/0003-github-default-mock-tests-only.md) (accepted)
- [0004 · só tokens, sem custo](../../../decisions/0004-show-tokens-only-no-cost.md) (accepted)
- [0005 · chaves dos quadros reais](../../../decisions/0005-real-board-keys.md) (accepted)
- [0006 · Copilot busca e edita atividades](../../../decisions/0006-copilot-search-edit-tasks.md) (proposed)
- [0007 · apagar com confirmação; título ambíguo pede escolha](../../../decisions/0007-copilot-delete-confirm-pick-task.md) (proposed)
- [0008 · mock só com NODE_ENV=test](../../../decisions/0008-mock-only-with-node-env-test.md) (proposed)

## Problemas conhecidos
- Ver "Dúvidas" em [as-is.md](as-is.md) (ainda não confirmados como bug).

## Histórico
- 2026-11-28 · init · módulo mapeado a partir do código existente (commit d9bf204); estado in-progress.
- 2026-11-28 · 0001-copilot-prd · rascunho do PRD (COP-R01 a COP-R08, todos pending) e decisões 0001 e 0002 propostas; estado mantido in-progress.
- 2026-11-28 · 0001-copilot-prd · respostas do usuário aplicadas ao rascunho (spec v2); decisões 0003 a 0005 propostas; estado mantido in-progress.
- 2026-11-28 · 0001-copilot-prd · PRD aprovado; requisitos COP-R01 a R08 pendentes.
- 2026-11-28 · 0003-copilot-edit-delete-prd · rascunho: COP-R09 a COP-R11 (pending), COP-RL10 a RL12, COP-RL04 ampliada; decisões 0006 e 0007 propostas; PRD volta a approved: false até o gate; estado mantido in-progress.
- 2026-11-28 · 0003-copilot-edit-delete-prd · respostas do usuário aplicadas (spec v2): COP-MSG03 a MSG05, COP-RL13 a RL16 (RL15 e RL16 e MSG03 vêm das respostas da demanda 0002); decisão 0008 proposta; estado mantido in-progress.
