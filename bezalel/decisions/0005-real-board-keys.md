---
decision: 0005-real-board-keys
date: 2026-11-28
demand: 0001-copilot-prd
recorded_in: 0001-copilot-prd
modules: [copilot, kanban]
status: accepted
superseded_by:
---

# 0005 · O Copilot usa as chaves dos quadros reais; quadro não encontrado vai para o primeiro

## Contexto
O mock e o provedor GitHub conhecem só os quadros API/WEB/OPS, que estão fixos no código. A spec v1 perguntou (pergunta 1) se o Copilot deve usar os quadros reais do Kanban e o que fazer com um quadro não encontrado. [confirmed] (work/0001-copilot-prd/spec.md v1; as-is.md "Dúvidas")

## Decisão
O Copilot reconhece os quadros pelas chaves dos quadros reais do Kanban. Quando o quadro não é informado ou não existe, a atividade vai para o primeiro quadro.

> "Sim, eu aceito as sugestões." (2026-11-28, 0001-copilot-prd, resposta à pergunta 1 da spec v1, sugestão "sim às duas")

## Alternativas consideradas
- Manter a lista fixa API/WEB/OPS: recusada ao aceitar a sugestão.

## Consequências
- O Copilot depende da lista de quadros do kanban. (COP-RL07, COP-RL02)

## Onde se aplica
- modules/copilot/prd.md, COP-RL02, COP-RL07
