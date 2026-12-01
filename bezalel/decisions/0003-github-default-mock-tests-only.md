---
decision: 0003-github-default-mock-tests-only
date: 2026-11-28
demand: 0001-copilot-prd
recorded_in: 0001-copilot-prd
modules: [copilot]
status: accepted
superseded_by:
---

# 0003 · GitHub Models é o provedor padrão; o mock fica só nos testes e declara "mock"

## Contexto
Hoje o padrão é `COPILOT_PROVIDER=mock` e o mock declara o modelo "gpt-4o-mini". A spec v1 perguntou (perguntas 2 e 3) se o mock continua padrão e que modelo ele declara. [confirmed] (work/0001-copilot-prd/spec.md v1; as-is.md "Dúvidas")

## Decisão
O provedor padrão passa a ser o GitHub Models. O mock é usado só nos testes e declara o modelo "mock".

> "Sim, eu aceito as sugestões. O mock é só no teste" (2026-11-28, 0001-copilot-prd, respostas às perguntas 2 e 3 da spec v1)

## Alternativas consideradas
- Manter o mock como padrão: recusada ("O mock é só no teste").
- Mock declarar "gpt-4o-mini": recusada ao aceitar a sugestão "mock".

## Consequências
- Sem `GITHUB_TOKEN`, o uso normal mostra o aviso COP-MSG02, não o mock. (COP-R08, COP-RL08)
- O modelo exibido pelo mock deixa de sugerir um modelo real. (COP-RL09)

## Onde se aplica
- modules/copilot/prd.md, COP-RL08, COP-RL09
