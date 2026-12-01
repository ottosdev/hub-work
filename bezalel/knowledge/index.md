---
updated: 2026-11-28
modules_approved: true
---

# Índice do conhecimento

## Ordem de leitura
Leia este arquivo, depois `modules/<module>/index.md` e só o chunk de que precisar.
Termos do projeto em [glossary.md](glossary.md).

## Módulos

| Módulo | Nome | Propósito | Estado | Evidência |
|---|---|---|---|---|
| today | Hoje | Painel do dia: atrasadas, hoje, próximos 7 dias, anel de progresso, tokens vencendo e resumo dos projetos | in-progress | [confirmed] (src/server/services/today.ts; src/features/today) |
| kanban | Projetos & Kanban | Quadros (projetos) com colunas, tarefas, tags e checklist; visão de projetos com progresso | in-progress | [confirmed] (src/features/kanban; src/features/projects; usuário juntou e aprovou no init) |
| snippets | Snippets & Comandos | Guardar trechos de código e comandos com linguagem e tags | in-progress | [confirmed] (src/features/snippets) |
| standup | Stand-up Log (diário) | Registro diário ontem/hoje/bloqueios, com sugestão a partir das tarefas | in-progress | [confirmed] (src/features/standup; usuário chama de diário) |
| vault | Cofre | Senhas, tokens, chaves SSH e notas cifradas com senha mestra | in-progress | [confirmed] (src/server/vault) |
| copilot | Copilot | Assistente que cria atividades e lê o resumo do dia; contador de tokens | in-progress | [confirmed] (src/server/copilot) |
| shell | Shell | Sidebar, paleta de comandos, atalhos e tema claro/escuro | in-progress | [confirmed] (src/components/shell; src/features/palette) |
| auth | Login | Login de usuário único; multiusuário não agora | not-started | [confirmed] (usuário no init) |

## Fontes
Nenhuma ainda.
