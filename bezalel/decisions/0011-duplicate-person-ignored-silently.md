---
decision: 0011-duplicate-person-ignored-silently
date: 2026-12-02
demand: 0004-task-people-blocked-column
recorded_in: 0004-task-people-blocked-column
modules: [kanban]
status: accepted
superseded_by:
---

# 0011 · Pessoa repetida é ignorada em silêncio; vale o nome digitado primeiro

## Contexto
A spec da demanda 0004 diz que nome repetido na mesma atividade conta uma vez (PROP-02, AC-17) e, na Q11, que "ana" e "Ana" são a mesma pessoa. Faltava o que a tela faz quando o usuário informa de novo uma pessoa já na atividade; o protótipo perguntou (pergunta 7). [confirmed] (spec 0004 Q11; prototype/index.html; handoff 05)

## Decisão
Nomes são comparados ignorando maiúsculas/minúsculas e espaços nas pontas; acentos contam ("Ana" e "Aná" são pessoas diferentes). [confirmed] (plano v1 pergunta 5; request.md 2026-12-02: "Aceito todas") Informar de novo uma pessoa que já está na atividade limpa o campo sem aviso e sem marcar "Alterações não salvas"; ela continua uma vez só. Na lista de pessoas, vale o nome como foi digitado na primeira vez. O servidor também remove repetidos.

> "Aprovar plano" (usuário, 2026-12-02, aprovação do plano v2)

## Alternativas consideradas
- Mostrar "já está na atividade": retirado no protótipo (texto que a spec não tem).
- Recusar o salvamento: contraria AC-17.

## Consequências
- Igual ao tratamento atual das tags (tasks.ts:102). (spec 0004 PROP-02, AC-16, AC-17)

## Onde se aplica
- work/0004-task-people-blocked-column/plan.md, T-06, T-10
