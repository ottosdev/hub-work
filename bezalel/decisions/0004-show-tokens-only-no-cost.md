---
decision: 0004-show-tokens-only-no-cost
date: 2026-11-28
demand: 0001-copilot-prd
recorded_in: 0001-copilot-prd
modules: [copilot]
status: accepted
superseded_by:
---

# 0004 · O Copilot mostra só tokens, sem custo

## Contexto
O Copilot mostra tokens e um custo estimado, mas o plano do GitHub Models usado é gratuito. A spec v1 perguntou (pergunta 6) o que mostrar. [confirmed] (work/0001-copilot-prd/spec.md v1; as-is.md "Resumo")

## Decisão
A janela mostra os tokens de entrada e saída. Não mostra custo.

> "Só tokens, a última pergunta, a sexta pergunta." (2026-11-28, 0001-copilot-prd)

## Alternativas consideradas
- Custo estimado: recusada (o plano é gratuito).
- Não mostrar nada: recusada.

## Consequências
- O custo estimado sai da janela. (COP-R07)

## Onde se aplica
- modules/copilot/prd.md, COP-R07
