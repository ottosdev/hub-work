---
module: standup
name: Stand-up Log (diário)
updated: 2026-11-28
read_at: d9bf204
---

# Stand-up Log (diário): como está

## Resumo
Um registro por dia com ontem, hoje e bloqueios. Botão "Preencher pelas tarefas" sugere o texto a partir do Kanban. Histórico com bloqueios destacados. [confirmed] (src/server/services/standup.ts; README.md)

## Telas e rotas
- `/standup`: formulário, prévia e histórico. [inferred] (README.md)

## Ações e endpoints
- `GET /api/standups` (últimos 60) e `PUT /api/standups` (upsert por data). [confirmed] (src/app/api/standups/route.ts:15-16; standups.ts:13)
- `GET /api/standups/suggest`. [inferred] (nome da rota)

## Dados
- `standups` (date única, yesterday, today, blockers). [confirmed] (001_init.ts:79-85)

## Regras encontradas no código
- Data `AAAA-MM-DD`; cada campo ≤ 5000. [confirmed] (src/app/api/standups/route.ts:8-13)
- Sugestão: ontem = concluídas no último dia com conclusões; hoje = abertas com prazo ≤ hoje ou em coluna intermediária; bloqueios = tag "bloqueio". [confirmed] (src/server/services/standup.ts:7-26)

## Testes
- `tests/repositories.test.ts` › "upsert de stand-up por data", "sugere stand-up pelas tarefas", 2 testes. [confirmed]

## Depende de
- kanban (tarefas, colunas, tag "bloqueio"). [confirmed] (standup.ts:3)

## Dúvidas
- [ ] Não há excluir registro nem ver além dos últimos 60. Basta para um diário? (standups.ts:13)
- [ ] Como diário, você quer só ontem/hoje/bloqueios ou também um campo livre?
