---
decision: 0001-github-token-in-env
date: 2026-11-28
demand: 0001-copilot-prd
recorded_in: 0001-copilot-prd
modules: [copilot, vault]
status: accepted
superseded_by:
---

# 0001 · O token do GitHub Models fica no `.env`, não no cofre

## Contexto
Para ligar o provedor real do Copilot é preciso um `GITHUB_TOKEN` com `models:read`. A pergunta era guardá-lo no `.env` ou no cofre cifrado, cuja chave só existe na memória do servidor (context.md:23). [confirmed] (work/0001-copilot-prd/request.md "Mensagens posteriores")

## Decisão
O `GITHUB_TOKEN` é lido do arquivo `.env` do projeto. O Copilot não depende do cofre estar aberto.

> "Hoje já tem um no Envy, no gratuito, né? Então deixa no Envy." (2026-11-28, 0001-copilot-prd)

## Alternativas consideradas
- Guardar no cofre: o usuário escolheu o `.env`.

## Consequências
- O Copilot funciona com o cofre trancado. [inferred] (o token não passa pelo cofre)
- O `.env` não pode ir para o git; hoje o `.gitignore` ignora `.env*`. [inferred] (.gitignore:34)
- A restrição do cofre (chave só em memória) não se aplica a este token. (COP-R04)

## Onde se aplica
- modules/copilot/prd.md, COP-R04
