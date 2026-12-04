---
demand: 0004-task-people-blocked-column
from: analyst
to: orchestrator
mode: draft
created: 2026-12-02
updated: 2026-12-02
tasks_done: []
tasks_open: []
verdict: warning
---

# Handoff 02 · analyst → orchestrator

## O que foi feito
- Spec v1 escrita: [spec.md](../spec.md), `approved: false`, `chunks: []` (kanban sem chunks; evidência pelo as-is, código e respostas do usuário).
- Duas partes: (a) pessoas da atividade (AC-13 a AC-20) e (b) coluna Bloqueada (AC-01 a AC-12).
- Regras propostas PROP-01 a PROP-07 na própria spec, por falta de PRD do kanban (risco aceito pelo usuário).

## O que não foi feito
- Critérios de pessoas e de motivo do bloqueio ficaram [gap] até as respostas Q1-Q4 e Q6.
- PRD do kanban não foi escrito (fica para uma demanda de conhecimento do kanban).

## Perguntas em aberto
- Q1-Q10 em [spec.md](../spec.md) "Perguntas em aberto", cada uma com sugestão.

## Riscos e pedidos fora da pasta da demanda
- Diário: "Preencher pelas tarefas" põe tarefas de Bloqueada em "hoje", não em "bloqueios" (só tag `bloqueio`). [confirmed] (src/server/services/standup.ts:22-25)
- Seed cria colunas próprias sem Bloqueada. [confirmed] (src/server/db/seed.ts:8-10)
- Bloqueada precisa ser identificável sem depender do nome, pois colunas podem ser renomeadas (PROP-03). [confirmed] (PATCH /api/columns/[id])
- Pessoas não podem ser guardadas como JSON (portabilidade). [confirmed] (context.md "Restrições")

## Veredito
- warning: spec coerente, mas com 10 perguntas abertas; o gate só depois das respostas ou da aceitação explícita de cada uma.
