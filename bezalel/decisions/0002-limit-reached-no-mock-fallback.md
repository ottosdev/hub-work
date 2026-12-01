---
decision: 0002-limit-reached-no-mock-fallback
date: 2026-11-28
demand: 0001-copilot-prd
recorded_in: 0001-copilot-prd
modules: [copilot]
status: accepted
superseded_by:
---

# 0002 · Limite gratuito estourado: mostrar "limite atingido", sem voltar para o mock

## Contexto
O plano gratuito do GitHub Models tem limite de uso. A pergunta era o que o Copilot faz quando o limite estoura: avisar ou responder pelo mock. [confirmed] (work/0001-copilot-prd/request.md "Mensagens posteriores")

## Decisão
Quando o GitHub Models recusa por limite, o Copilot mostra ao usuário uma mensagem de limite atingido. Não troca para o mock e não cria nem resume nada nessa mensagem. O texto é "Limite atingido." (COP-MSG01).

> "Não, quando estourar, apresenta uma mensagem dizendo que acabou o limite, tá bom? Limite atingido, nada de mock." (2026-11-28, 0001-copilot-prd)

> "Sim, eu aceito as sugestões. [...] limite atingindo tem que ter." (2026-11-28, 0001-copilot-prd, resposta à pergunta 4 da spec v1, sugestão "Limite atingido.")

## Alternativas consideradas
- Voltar para o mock ao estourar: recusada pelo usuário ("nada de mock").

## Consequências
- Com o limite estourado, o Copilot fica sem responder até o limite voltar. (COP-R05, COP-RL05)

## Onde se aplica
- modules/copilot/prd.md, COP-R05, COP-RL05
