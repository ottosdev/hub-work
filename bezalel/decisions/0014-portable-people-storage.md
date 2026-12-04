---
decision: 0014-portable-people-storage
date: 2026-12-02
demand: 0004-task-people-blocked-column
recorded_in: 0004-task-people-blocked-column
modules: [kanban]
status: accepted
superseded_by:
---

# 0014 · Pessoas em tabela própria e tabela de ligação, portáveis

## Contexto
A spec da demanda 0004 pede uma lista própria de pessoas reaproveitada entre atividades, guardada só com tipos portáveis SQLite ↔ Postgres, sem JSON. [confirmed] (spec 0004 PROP-02 e "Regras de negócio"; context.md "Restrições"; stack.md)

## Decisão
- `people`: `id` (text), `name` (text, como digitado na primeira vez), `name_key` (text, única: nome sem espaços nas pontas e em minúsculas), `created_at` (text ISO).
- `task_people`: `task_id` (→ tasks, cascata ao excluir), `person_id` (→ people), `position` (double precision), chave primária (`task_id`, `person_id`).
- `name_key` é calculada na aplicação, não por `lower()` ou collation do banco, para dar o mesmo resultado nos dois bancos. Escritas junto com a tarefa, na mesma transação.

> "Aprovar plano" (usuário, 2026-12-02, aprovação do plano v2)

## Alternativas consideradas
- Lista de nomes em JSON na tarefa: proibido pela restrição de portabilidade e não permite lista própria.
- Comparar com `lower()` no SQL: difere entre SQLite e Postgres para letras acentuadas.

## Consequências
- Excluir tarefa leva as ligações; a pessoa fica (spec 0004 AC-20). Renomear/excluir pessoa fica para demanda futura.

## Onde se aplica
- work/0004-task-people-blocked-column/plan.md, T-01, T-06, T-07
