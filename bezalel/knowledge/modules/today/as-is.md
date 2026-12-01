---
module: today
name: Hoje
updated: 2026-11-28
read_at: d9bf204
---

# Hoje: como está

## Resumo
Mostra o dia a partir das tarefas de todos os quadros: atrasadas, para hoje, próximos 7 dias, anel de progresso do dia, itens do cofre vencendo e resumo por quadro. Campo QuickAdd para criar atividade. [confirmed] (src/server/services/today.ts; README.md)

## Telas e rotas
- `/`: tela Hoje (anel, contadores, QuickAdd, grupos, tokens vencendo, progresso). [inferred] (README.md; `src/features/today/TodayView.tsx` não lido por inteiro)

## Ações e endpoints
- `GET /api/today` → `buildToday()`. [inferred] (nome da rota; README.md)

## Regras encontradas no código
- Atrasada: aberta, com `due` < hoje; ordenação por prazo e depois prioridade desc. [confirmed] (src/server/services/today.ts:32-33)
- Próximos 7 dias: `due` > hoje e ≤ hoje + 7. [confirmed] (src/server/services/today.ts:35-36)
- Anel: concluídas hoje / (atrasadas + hoje + concluídas hoje). [confirmed] (src/server/services/today.ts:38-40)
- Cofre vencendo: `expires` entre 30 dias atrás e 14 dias à frente. [confirmed] (src/server/services/today.ts:43-46)
- Resumo por quadro: abertas, concluídas, % e atrasadas, contagem por coluna. [confirmed] (src/server/services/today.ts:14-25)

## Testes
- `tests/repositories.test.ts` › "monta atrasadas, hoje, próximos 7 dias e tokens vencendo", 1 teste. [confirmed]
- Sem cobertura: anel do dia e tela. [inferred] (só um teste de serviço)

## Depende de
- kanban (tarefas e quadros) e vault (`expires` dos itens). [confirmed] (src/server/services/today.ts:6,42)

## Dúvidas
- [ ] "Concluída hoje" usa o dia local do servidor (`todayISO(new Date(doneAt))`). Correto para você? (src/server/services/today.ts:51)
