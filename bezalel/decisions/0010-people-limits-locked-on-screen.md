---
decision: 0010-people-limits-locked-on-screen
date: 2026-12-02
demand: 0004-task-people-blocked-column
recorded_in: 0004-task-people-blocked-column
modules: [kanban]
status: accepted
superseded_by:
---

# 0010 · A tela trava os limites de pessoas, sem contador

## Contexto
A spec da demanda 0004 fixa nome de 1 a 60 caracteres e até 10 pessoas por atividade, com recusa 400 `VALIDATION` no servidor, mas não diz como a tela mostra os limites. O protótipo perguntou (pergunta 6). [confirmed] (spec 0004 AC-18, AC-19; prototype/index.html; handoff 05)

## Decisão
O campo "Pessoas" não deixa digitar mais de 60 caracteres e fica desabilitado quando a atividade tem 10 pessoas. Não há contador nem texto novo. O servidor valida os mesmos limites e recusa com 400 `VALIDATION`. As 10 pessoas são contadas depois de tirar os repetidos (mesma chave da decisão 0011): "Ana" duas vezes + 9 outras é aceito. [confirmed] (plano v1 pergunta 2; request.md 2026-12-02: "Aceito todas")

> "Aprovar plano" (usuário, 2026-12-02, aprovação do plano v2)

## Alternativas consideradas
- Contador "N/10": retirado no gate do protótipo (texto que a spec não tem).
- Só validar no servidor: o usuário veria um erro genérico ao salvar.

## Consequências
- A recusa do servidor só aparece por chamada direta à API. (spec 0004 AC-18, AC-19)

## Onde se aplica
- work/0004-task-people-blocked-column/plan.md, T-08, T-10
