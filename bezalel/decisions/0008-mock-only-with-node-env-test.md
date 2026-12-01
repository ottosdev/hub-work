---
decision: 0008-mock-only-with-node-env-test
date: 2026-11-28
demand: 0002-connect-github-models
recorded_in: 0003-copilot-edit-delete-prd
modules: [copilot]
status: proposed
superseded_by:
---

# 0008 · O mock só é aceito com NODE_ENV=test; fora disso, GitHub Models

## Contexto
A decisão 0003 diz que o mock serve só para os testes, mas não diz o que fazer se o `.env` tiver `COPILOT_PROVIDER=mock` fora dos testes. A spec v1 da demanda 0002 perguntou isso (pergunta 1). [confirmed] (work/0002-connect-github-models/spec.md "Perguntas em aberto"; decisions/0003-github-default-mock-tests-only.md)

## Decisão
O provedor mock só é aceito quando `NODE_ENV=test`. Fora disso, mesmo com `COPILOT_PROVIDER=mock`, o Copilot usa o GitHub Models.

> "Aceito todas" (2026-11-28, 0002-connect-github-models, aceita a sugestão 1 da spec v1: mock só com NODE_ENV=test, fora disso GitHub)

## Alternativas consideradas
- Respeitar `COPILOT_PROVIDER=mock` em qualquer ambiente: contradiz a decisão 0003.

## Consequências
- Detalha a decisão 0003 sem mudá-la. (COP-RL08, COP-RL16)

## Onde se aplica
- modules/copilot/prd.md, COP-RL16
