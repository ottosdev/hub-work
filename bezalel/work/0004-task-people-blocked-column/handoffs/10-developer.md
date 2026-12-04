---
demand: 0004-task-people-blocked-column
from: developer
to: orchestrator
mode: fix
created: 2026-12-02
updated: 2026-12-02
tasks_done: [T-10, T-11]
tasks_open: []
verdict: warning
---

# Handoff 10 · developer → orchestrator

## O que foi feito
- T-11 (AC-23, tela 1): em [KanbanCard.tsx](../../../../src/features/kanban/KanbanCard.tsx) as iniciais deixam de se sobrepor: removido `-ml-1.5` (e `first:ml-0`) dos círculos e do "+N", e o contêiner ganhou `gap-1`. Círculos de 22px ficam separados e as letras inteiras.
- T-10 (tela 2): em [TaskSheet.tsx](../../../../src/features/kanban/TaskSheet.tsx) o menu de sugestões ganhou `w-max max-w-[calc(100vw-3rem)]` e cada opção `whitespace-nowrap`; `+ Adicionar "Bruno" (nova pessoa)` fica em uma linha.

## Verificações
| Comando | Resultado |
|---|---|
| `npm run typecheck` | passou |
| `npm run lint` | 0 erros (aviso antigo em `tests/repositories.test.ts`) |
| `npm test` | 68 de 68 passaram |

## Riscos
- Não conferi no navegador: precisa de olhar visual do qa (card com 3+ pessoas e menu de pessoas com nome novo) antes de fechar T-10, T-11 e T-18.
- O protótipo sobrepõe os círculos em 6px (`margin-left:-6px`); segui o pedido (separados e legíveis), então há um pequeno desvio deliberado: espaço de 4px em vez de sobreposição.
- O menu continua sendo uma lista flutuante e cobre o campo "É um bug" enquanto aberto (como no protótipo, `.menu` absoluto); a correção foi só a quebra de linha.

## Veredito
- warning: código corrigido, checks verdes; falta a conferência visual do qa.
