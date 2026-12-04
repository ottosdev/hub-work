---
decision: 0016-new-task-skips-blocked-column
date: 2026-12-02
demand: 0004-task-people-blocked-column
recorded_in: 0004-task-people-blocked-column
modules: [kanban]
status: accepted
superseded_by:
---

# 0016 · Tarefa criada sem coluna não cai na Bloqueada

## Contexto
Hoje a tarefa criada sem coluna vai para a primeira coluna não concluída (tasks.ts:88). A spec da demanda 0004 diz que a tarefa nova vai para Backlog no quadro padrão (AC-10), mas um quadro antigo pode ter a Bloqueada aproveitada como primeira coluna não concluída (AC-21). O plano v1 perguntou (pergunta 1). [confirmed] (spec 0004 AC-10, AC-21; plan.md v1; request.md 2026-12-02: "Aceito todas")

## Decisão
A tarefa criada sem coluna vai para a primeira coluna, por posição, não concluída e sem a marca de Bloqueada. Só cai na Bloqueada se o quadro não tiver outra coluna não concluída.

> "Aprovar plano" (usuário, 2026-12-02, aprovação do plano v2)

## Alternativas consideradas
- Manter a regra atual (primeira não concluída, qualquer que seja): uma tarefa nova nasceria bloqueada sem o usuário pedir.

## Consequências
- `create` do repositório de tarefas passa a olhar `is_blocked`; no quadro padrão o resultado não muda (Backlog). (spec 0004 AC-10)

## Onde se aplica
- work/0004-task-people-blocked-column/plan.md, T-05, T-14
