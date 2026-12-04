---
demand: 0004-task-people-blocked-column
from: analyst
to: orchestrator
mode: revise
created: 2026-12-02
updated: 2026-12-02
tasks_done: []
tasks_open: []
verdict: warning
---

# Handoff 03 · analyst → orchestrator

## O que foi feito
- Spec v2: [spec.md](../spec.md), `approved: false`, `chunks: []`. Resposta "Aceito todas" (2026-12-02) aplicada às Q1-Q10 como [confirmed].
- PROP-01, 02, 04, 05, 06 confirmados; novos PROP-08 (concluir/reabrir de Bloqueada), PROP-09 (aproveitar coluna "Bloqueada" existente), PROP-10 (pessoas no card).
- AC-08, 09, 11, 13-16, 18 passaram a [confirmed] com valores concretos; AC-12 virou "sem motivo"; novos AC-19 (limite de 10 pessoas), AC-21 (coluna "Bloqueada" existente), AC-22 (Bloqueada renomeada), AC-23 (card com "+N").
- Motivo do bloqueio e tela de renomear/excluir pessoa foram para Fora do escopo. Seed entra no escopo.
- Erros de validação de pessoas seguem o formato atual do servidor (400 `VALIDATION`, src/server/http.ts:21-23), sem texto novo.

## O que não foi feito
- Textos derivados MSG-03 (ajuda da criação de quadro) e MSG-04 (rótulo "Pessoas") estão [inferred]: confirmar no gate.

## Perguntas em aberto
- Q11 (comparação de nomes e casos extremos da migração), sugestão: ignorar maiúsculas/minúsculas e espaços nas pontas; só colunas não concluídas; a primeira pela posição se houver mais de uma.

## Riscos e pedidos fora da pasta da demanda
- Diário: tarefas em Bloqueada vão para "hoje", não "bloqueios". [confirmed] (standup.ts:22-25)
- Pessoas sem renomear/excluir: nome errado fica na lista. [inferred] (resposta Q9)
- Kanban segue sem PRD: os PROP-xx devem ir para uma demanda de conhecimento do kanban.

## Veredito
- warning: spec coerente e quase fechada; falta só Q11 (casos extremos). Responder Q11 ou aceitar a sugestão libera o gate.
