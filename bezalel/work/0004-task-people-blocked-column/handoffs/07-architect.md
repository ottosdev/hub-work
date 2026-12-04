---
demand: 0004-task-people-blocked-column
from: architect
to: orchestrator
mode: plan
created: 2026-12-02
updated: 2026-12-02
tasks_done: []
tasks_open: []
verdict: approved
---

# Handoff 07 · architect → orchestrator

## O que foi feito
- [plan.md](../plan.md) v2, `approved: false`: aplicadas literalmente as 5 sugestões aceitas pelo usuário ("Aceito todas", request.md 2026-12-02).
  - P1: T-05 manda a tarefa sem coluna para a primeira não concluída sem marca de Bloqueada; caso novo em T-14.
  - P2: T-08 conta as 10 pessoas depois de tirar repetidos (não copia o `.max()` das tags); caso novo em T-16.
  - P3: migração segue por `npm run db:migrate`; registrado em Riscos para a entrega.
  - P4: T-02 põe a Bloqueada no fim do quadro sem coluna concluída; caso novo em T-13.
  - P5: acentos contam na chave do nome (T-06, T-10); casos novos em T-15 e T-17.
- Decisões (`proposed`, status e citações intocados): conteúdo de 0010 (P2), 0011 (P5) e 0015 (P4) completado; rascunho novo [0016-new-task-skips-blocked-column](../../../decisions/0016-new-task-skips-blocked-column.md) (P1), citação "pending: plan gate".
- Cobertura dos 23 ACs sem mudança; nenhuma tarefa nova.

## O que não foi feito
- Nenhum código; spec e `request.md` não tocados.

## Perguntas em aberto
- Nenhuma.

## Riscos e pedidos fora da pasta da demanda
- Decisões 0009 a 0016 aguardam citação e `accepted` no gate do plano. [confirmed] (plan.md "Decisões")
- App não migra ao subir: a entrega deve mandar rodar `npm run db:migrate`. [confirmed] (src/server/db/migrate.ts; resposta P3)

## Veredito
- approved: plano v2 completo, sem perguntas abertas; pronto para o gate do usuário.
