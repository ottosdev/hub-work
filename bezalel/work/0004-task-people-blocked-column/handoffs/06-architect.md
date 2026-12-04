---
demand: 0004-task-people-blocked-column
from: architect
to: orchestrator
mode: plan
created: 2026-12-02
updated: 2026-12-02
tasks_done: []
tasks_open: [T-01, T-02, T-03, T-04, T-05, T-06, T-07, T-08, T-09, T-10, T-11, T-12, T-13, T-14, T-15, T-16, T-17, T-18]
verdict: warning
---

# Handoff 06 · architect → orchestrator

## O que foi feito
- [plan.md](../plan.md) v1, `approved: false`, a partir da spec v2 e do protótipo aprovado (2026-12-02).
- 18 tarefas: T-01 a T-12 developer (migration 003 com `columns.is_blocked`, `people`, `task_people` e passo de dados idempotente; 5 colunas no quadro novo e no seed; pessoas no repositório, rotas, `TaskSheet` e card; MSG-03), T-13 a T-18 qa (testes Vitest SQLite/Postgres, funções puras da tela, roteiro manual).
- Todos os 23 ACs com tarefa e teste; AC-03, 07, 08, 09, 20, 22 provados só por teste automático.
- Rascunhos `proposed` em `bezalel/decisions/`: 0009 (ocre), 0010 (limites travados na tela), 0011 (repetida ignorada em silêncio), 0012 (ordem de inclusão), 0013 (Bloqueada por marca, não pelo nome), 0014 (armazenamento portável de pessoas), 0015 (migração idempotente). Citação do usuário vazia: "pending: plan gate".

## O que não foi feito
- Nenhum código; `request.md` e a spec não foram tocados.

## Perguntas em aberto
1. Tarefa nova sem coluna pula a Bloqueada quando ela é a primeira não concluída? Sugestão: sim.
2. Limite de 10 conta depois de tirar repetidos? Sugestão: sim.
3. Migração só por `npm run db:migrate`? Sugestão: sim.
4. Quadro sem coluna concluída: Bloqueada no fim? Sugestão: sim.
5. Acentos contam na comparação de nomes? Sugestão: sim (pessoas diferentes).

## Riscos
- App não migra ao subir: entrega precisa mandar rodar o comando.
- Passo de dados dentro da transação do migrator no Postgres.
- `Task.people` pode pedir ajuste de tipos no Copilot e no Hoje.

## Veredito
- warning: plano completo, com 5 perguntas abertas para o gate.
