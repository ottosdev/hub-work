---
decision: 0015-blocked-migration-idempotent
date: 2026-12-02
demand: 0004-task-people-blocked-column
recorded_in: 0004-task-people-blocked-column
modules: [kanban]
status: accepted
superseded_by:
---

# 0015 · A migração da coluna Bloqueada é idempotente por quadro

## Contexto
A spec da demanda 0004 pede que quadros existentes recebam a Bloqueada uma única vez, sem perder tarefas, posições, números nem histórico, e que rodar de novo não crie segunda coluna, mesmo com a Bloqueada renomeada. [confirmed] (spec 0004 PROP-07, AC-02, AC-03, AC-22)

## Decisão
O passo de dados da migration 003 trata cada quadro assim: se já tem coluna com `is_blocked = 1`, não faz nada; senão aproveita a coluna "Bloqueada" existente (decisão 0013) ou cria uma logo antes da primeira coluna concluída; se o quadro não tem coluna concluída, cria no fim do quadro. [confirmed] (plano v1 pergunta 4; request.md 2026-12-02: "Aceito todas") Não altera tarefas nem `board_counters`. O passo fica numa função própria que pode rodar de novo sem efeito.

> "Aprovar plano" (usuário, 2026-12-02, aprovação do plano v2)

## Alternativas consideradas
- Confiar só no controle do migrator (roda cada migration uma vez): não cobre rodar o passo de novo à mão nem restauração de banco.

## Consequências
- Testes rodam o passo duas vezes e conferem uma só Bloqueada por quadro. (spec 0004 AC-03, AC-22)

## Onde se aplica
- work/0004-task-people-blocked-column/plan.md, T-02, T-13
