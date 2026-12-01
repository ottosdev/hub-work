---
module: kanban
name: Projetos & Kanban
updated: 2026-11-28
read_at: d9bf204
---

# Projetos & Kanban: como está

## Resumo
Quadros (projetos) com chave curta (ex.: API), quatro colunas padrão e tarefas numeradas por quadro (API-12), com prioridade, prazo, tags e checklist. Arrastar entre colunas; concluir/reabrir. Tela Projetos mostra progresso por quadro. [confirmed] (src/server/repositories/kysely/tasks.ts; boards.ts)

## Telas e rotas
- `/projetos`: cards dos quadros, barra segmentada, legenda. [inferred] (README.md)
- `/quadros/[id]`: Kanban com filtro, arrastar e Sheet de edição com "Alterações não salvas". [inferred] (README.md; src/features/kanban/*)

## Ações e endpoints
- `GET/POST /api/boards`: lista com abertas; cria quadro (nome ≤ 40, chave 2-5 letras maiúsculas, cor preset ou hex). [confirmed] (src/app/api/boards/route.ts:10-27)
- `PATCH /api/columns/[id]`: renomeia/recolore coluna. [confirmed] (src/app/api/columns/[id]/route.ts)
- `GET/POST /api/tasks`, `GET/PATCH/DELETE /api/tasks/[id]`, `PATCH /api/tasks/[id]/move`, `POST /api/tasks/[id]/toggle-done`. [confirmed] (src/app/api/tasks/**)
- `GET /api/projects/summary`. [inferred] (nome da rota)

## Dados
- `boards` (key única), `columns` (`is_done`), `tasks` (number, priority, due, done_at, prev_column_id, position), `task_tags`, `checklist_items`, `board_counters`. [confirmed] (src/server/db/migrations/001_init.ts:5-60)

## Regras encontradas no código
- Novo quadro cria colunas Backlog, Em progresso, Revisão, Concluído (só esta conta como concluída). [confirmed] (boards.ts:33)
- Chave duplicada → 409 "A chave X já existe". [confirmed] (src/app/api/boards/route.ts:26)
- Número da tarefa sequencial por quadro, dentro da transação. [confirmed] (tasks.ts:89-92)
- Tarefa: título 1-200, descrição ≤ 5000, prioridade 1-3 (padrão 2), prazo `AAAA-MM-DD`, ≤ 12 tags de ≤ 30, checklist ≤ 50 itens de ≤ 200. [confirmed] (src/app/api/tasks/route.ts:8-17)
- Entrar na coluna concluída grava `done_at` e a coluna anterior; sair limpa `done_at`. [confirmed] (tasks.ts:59-64)
- Concluir/reabrir volta para a coluna anterior (ou a primeira não concluída). [confirmed] (tasks.ts:152-166)
- Mover para coluna de outro quadro → 400 "Coluna inválida para este quadro". [confirmed] (src/app/api/tasks/[id]/move/route.ts:15)
- Posição fracionária entre vizinhos; renumera a coluna quando o espaço acaba. [confirmed] (tasks.ts:49-58)

## Testes
- `tests/repositories.test.ts` › "tasks", 6 testes (chaves, posição, mover, outro quadro, toggle-done, tags/checklist/cascata). [confirmed]
- Sem cobertura: criar quadro e chave duplicada, editar coluna. [inferred] (nenhum teste com esses nomes)

## Depende de
- shell (atalho `N`, paleta). [inferred] (README.md)

## Dúvidas
- [ ] `PATCH /api/tasks/[id]` com `columnId` de outro quadro lança erro comum → responde 500, não 400 como o `/move`. Bug? (src/app/api/tasks/[id]/route.ts:21; tasks.ts:45)
- [ ] Criar tarefa com `boardId` inexistente → "Quadro sem colunas" vira 500. Deveria ser 404? (tasks.ts:87)
- [ ] Não há como editar/excluir quadro, nem criar/excluir/reordenar colunas. Falta ou é intencional? (boards.ts)
