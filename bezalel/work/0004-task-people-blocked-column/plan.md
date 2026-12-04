---
demand: 0004-task-people-blocked-column
modules: [kanban]
updated: 2026-12-02
version: 2
prototype: approved
prototype_approved_on: 2026-12-02
approved: true
approved_on: 2026-12-02
chunks: []
---

# 0004 · Pessoas na atividade e coluna Bloqueada no Kanban: plano

## Abordagem
Uma migration nova (`003`) traz tudo que muda no banco, só com tipos portáveis: marca `is_blocked` (inteiro 0/1) em `columns`, tabelas `people` e `task_people`, e um passo de dados idempotente que dá a cada quadro existente a sua Bloqueada. A Bloqueada é reconhecida pela marca, não pelo nome (PROP-03); as regras de concluir/reabrir e mover não mudam, porque dependem só de `is_done` (tasks.ts:59-64, 152-166). As pessoas seguem o caminho das tags: lista de textos no corpo da tarefa, validada com zod nas duas rotas e gravada na mesma transação da tarefa; o servidor liga cada nome a uma pessoa da lista própria, criando-a se não existir. Na tela, o campo "Pessoas" entra no `TaskSheet` como o campo Tags, e o card mostra as iniciais. Coluna Bloqueada no quadro, no seletor de coluna, na barra de Projetos e no Hoje aparece sozinha, porque essas telas já leem `board.columns`. [confirmed] (spec v2 "Dentro do escopo", "Regras de negócio"; stack.md "Restrições em detalhe"; código lido: tasks.ts, boards.ts, api/tasks/*, TaskSheet.tsx, KanbanCard.tsx, ProjectsView.tsx:41-46, 77)

Código lido só para seguir padrões e achar arquivos; nada copiado aqui. Padrões seguidos: migration como `002_task_is_bug.ts`; repositório Kysely com interface em `repositories/types.ts`; rota com `handle()` + `body(req, schema)`; testes Vitest em SQLite em memória que rodam também em Postgres (`tests/helpers.ts`). [confirmed] (stack.md "Skills candidatas")

## Tarefas
| Id | Tarefa | Arquivos | ACs | Pronto quando | Quem |
|---|---|---|---|---|---|
| T-01 | Schema da migration 003: `columns.is_blocked` (integer 0/1, padrão 0); tabela `people` (id text, `name` text, `name_key` text única, `created_at` text); tabela `task_people` (`task_id` → tasks com cascata, `person_id` → people, `position` double precision, chave primária composta). `down` desfaz. Tipos Kysely atualizados. Base: sem AC próprio; habilita AC-01 a AC-03, AC-13 a AC-23 | `src/server/db/migrations/003_people_blocked_column.ts` (`new`); `src/server/db/types.ts` | habilita AC-02, AC-03, AC-13, AC-20, AC-21, AC-22 | `npm run db:migrate` sobe e desce em SQLite e Postgres; `npm run typecheck` passa | developer |
| T-02 | Passo de dados da migration 003, exportado como função própria para poder rodar de novo: para cada quadro, se já há coluna com `is_blocked = 1`, nada; senão, a primeira coluna não concluída (por posição) cujo nome, sem espaços nas pontas e ignorando maiúsculas/minúsculas, é "bloqueada" ganha a marca (mantém nome, cor, posição e tarefas); senão, cria "Bloqueada" (MSG-02), cor `ochre`, não concluída, marcada, com posição entre a coluna anterior à primeira concluída e ela; se o quadro não tem coluna concluída, no fim do quadro (resposta à pergunta 4, decisão 0015). Não toca tarefas nem `board_counters` | `src/server/db/migrations/003_people_blocked_column.ts` (`new`) | AC-02, AC-03, AC-21, AC-22 | Testes de T-13 passam | developer |
| T-03 | `Column` ganha `isBlocked`; `toColumn` lê a marca; quadro novo nasce com 5 colunas na ordem Backlog, Em progresso, Revisão, Bloqueada (`ochre`, marcada), Concluído | `src/lib/types.ts`; `src/server/repositories/kysely/boards.ts` | AC-01 | Teste AC-01 de T-13 passa | developer |
| T-04 | Seed cria a Bloqueada (marcada, `ochre`) nos seus quadros, antes de Concluído, sem mudar onde cada tarefa de exemplo cai (os índices de coluna das tarefas concluídas mudam junto) | `src/server/db/seed.ts` | sem AC próprio (spec "Dentro do escopo": seed); habilita a demonstração de AC-04, AC-11 | `npm run db:reset` gera quadros com 5 colunas; teste "sugere stand-up pelas tarefas" segue verde | developer |
| T-05 | Tarefa criada sem coluna: destino = primeira coluna (por posição) não concluída e sem a marca `is_blocked`; cai na Bloqueada só se não houver outra não concluída (resposta à pergunta 1, decisão 0016) | `src/server/repositories/kysely/tasks.ts` (create, linha 88) | AC-10 | Testes AC-10 e "Bloqueada aproveitada como primeira coluna" de T-14 passam | developer |
| T-06 | Repositório de pessoas: `list()` (por nome) e um resolvedor usado dentro da transação da tarefa: tira espaços das pontas, calcula `name_key` (minúsculas, pt-BR, acentos mantidos: "Ana" e "Aná" são pessoas diferentes, resposta à pergunta 5, decisão 0011), remove repetidos pela chave mantendo o primeiro, acha a pessoa existente ou cria com o nome como digitado. Ligado em `createRepositories` | `src/server/repositories/kysely/people.ts` (`new`); `src/server/repositories/types.ts`; `src/server/repositories/index.ts`; `src/lib/types.ts` (tipo `Person`) | AC-13, AC-16, AC-17 | Testes de T-15 passam | developer |
| T-07 | Tarefa com pessoas: `Task.people` (id e nome, na ordem de inclusão); `hydrate` lê `task_people` por `position`; `create` grava as ligações; `update` substitui as ligações quando `people` vem no patch (como tags); excluir tarefa leva as ligações pela cascata, a pessoa fica | `src/server/repositories/kysely/tasks.ts`; `src/server/repositories/types.ts` (`TaskInput`, `TaskPatch`); `src/lib/types.ts` | AC-13, AC-14, AC-15, AC-16, AC-17, AC-20 | Testes de T-15 passam | developer |
| T-08 | Validação de `people` nas rotas de criar e editar: lista opcional de nomes de 1 a 60 caracteres após tirar espaços; até 10 pessoas distintas, contadas depois de tirar os repetidos pela mesma chave de T-06 (ex.: "Ana" duas vezes + 9 outras é aceito; resposta à pergunta 2, decisão 0010), diferente de tags, que contam antes; erro no formato atual (400, `code: "VALIDATION"`), sem texto novo | `src/server/schemas.ts`; `src/app/api/tasks/route.ts`; `src/app/api/tasks/[id]/route.ts` | AC-18, AC-19 | Testes de T-16 passam | developer |
| T-09 | `GET /api/people` (lista para as sugestões) e hook `usePeople`; `people` em `NewTask` e na mutação de edição; atualizações otimistas incluem `people` | `src/app/api/people/route.ts` (`new`); `src/lib/queries.ts`; `src/lib/api.ts` se preciso | AC-13, AC-15, AC-16 | Rota responde a lista; `npm run typecheck` passa | developer |
| T-10 | Campo "Pessoas" (MSG-04) no `TaskSheet`, depois de "Prazo" e antes de "Tags": chips na ordem de inclusão com remover; placeholder e opção de nova pessoa como no protótipo aprovado; sugestões da lista ao digitar; Enter ou vírgula adiciona; `maxlength` 60; campo desabilitado com 10 pessoas; nome já na atividade (ignorando maiúsculas/minúsculas e espaços nas pontas; acentos contam) é ignorado em silêncio e não marca "Alterações não salvas"; o texto pendente entra no salvar, como em Tags. Lógica de adicionar em função pura testável | `src/features/kanban/TaskSheet.tsx`; `src/features/kanban/people.ts` (`new`) | AC-13, AC-14, AC-15, AC-16, AC-17, AC-18, AC-19 | Telas 2 e 3 do protótipo reproduzidas; testes de T-17 passam | developer |
| T-11 | Pessoas no card: até 3 iniciais de 2 letras com nome completo ao passar o mouse, "+N" (MSG-05) com os demais nomes ao passar o mouse; nada quando não há pessoas. Cálculo em função pura | `src/features/kanban/KanbanCard.tsx`; `src/features/kanban/people.ts` (`new`) | AC-23 | Tela 1 do protótipo reproduzida; testes de T-17 passam | developer |
| T-12 | Texto de ajuda do "Novo projeto" passa a MSG-03, literal | `src/features/projects/ProjectsView.tsx` (linha 77) | AC-01, AC-11 | Texto igual à spec; barra e legenda já mostram Bloqueada (verificado em T-18) | developer |
| T-13 | Testes da coluna Bloqueada no banco: quadro novo (AC-01); quadro antigo montado parando o migrator em `002_task_is_bug`, com tarefas, posição, `done_at` e contador, depois migrado (AC-02); passo de dados rodado de novo e `migrateToLatest` de novo (AC-03); coluna "Bloqueada" já existente aproveitada (AC-21); Bloqueada renomeada para "Impedida" e passo rodado de novo (AC-22). Mais os casos da Q11 da spec: "bloqueada " com outra caixa, duas "Bloqueada", "Bloqueada" concluída; e quadro sem coluna concluída recebe a Bloqueada no fim (pergunta 4) | `tests/blocked-column.test.ts` (`new`) | AC-01, AC-02, AC-03, AC-21, AC-22 | `npm test` e `npm run test:pg` verdes | qa |
| T-14 | Testes de regra com Bloqueada: mover para e tirar de Bloqueada sem `done_at`, persistindo (AC-04, AC-05, AC-12); editar `columnId` para Bloqueada (AC-06); rota `PATCH /api/tasks/[id]/move` com Bloqueada de "WEB" responde 400 com MSG-01 e a tarefa não muda (AC-07), chamando o handler com os repositórios de teste em `globalThis.__workhubRepos`; concluir de Bloqueada grava `prev_column_id` e reabrir volta (AC-08, AC-09); tarefa nova vai para Backlog (AC-10); tarefa nova sem coluna num quadro em que a Bloqueada aproveitada é a primeira coluna não concluída vai para a seguinte não concluída (pergunta 1); contagem de abertas e segmento de Bloqueada em `summarizeBoards` (AC-11) | `tests/blocked-column.test.ts` (`new`) | AC-04, AC-05, AC-06, AC-07, AC-08, AC-09, AC-10, AC-11, AC-12 | `npm test` e `npm run test:pg` verdes | qa |
| T-15 | Testes de pessoas no repositório: criar com "Ana" e "Bruno" com lista vazia (AC-13); criar sem pessoas (AC-14); trocar "Ana" por "Carla" e "Ana" segue na lista (AC-15); reaproveitar "Ana", inclusive digitada "ana" (AC-16); "Ana" duas vezes vira uma (AC-17); "Ana" e "Aná" ficam duas pessoas (pergunta 5); ordem de inclusão preservada; excluir tarefa apaga a ligação e mantém a pessoa (AC-20) | `tests/people.test.ts` (`new`) | AC-13, AC-14, AC-15, AC-16, AC-17, AC-20 | `npm test` e `npm run test:pg` verdes | qa |
| T-16 | Testes de validação nas rotas `POST /api/tasks` e `PATCH /api/tasks/[id]`: nome com 60 aceito; vazio, só espaços e 61 recusados com 400 `VALIDATION`; 10 aceitas, 11 distintas recusadas, "Ana" duas vezes + 9 outras aceito com 10 pessoas gravadas (pergunta 2); após recusa as pessoas da tarefa não mudam | `tests/people.test.ts` (`new`) | AC-18, AC-19 | `npm test` verde | qa |
| T-17 | Testes das funções puras da tela: iniciais e "+N" para 0, 2 e 5 pessoas (AC-23); adicionar repetido ignorando maiúsculas/minúsculas, "Aná" depois de "Ana" é adicionada, limite 10, nome vazio ignorado (AC-17, AC-19) | `tests/people-ui.test.ts` (`new`) | AC-17, AC-19, AC-23 | `npm test` verde | qa |
| T-18 | Roteiro manual no app rodando, seguindo as telas do protótipo: arrastar para e de Bloqueada sem pedir motivo, recarregar (AC-04, AC-05, AC-12); escolher Bloqueada na edição (AC-06); criar com "Ana" e "Bruno", sugestão "An" (AC-13, AC-16); remover e adicionar na edição (AC-15); cards com 2, 3+"+2" e nenhuma pessoa (AC-23); tela Projetos com 3 abertas, segmento e legenda de Bloqueada e MSG-03 (AC-01, AC-11) | sem arquivo de código; resultado no handoff de qa | AC-01, AC-04, AC-05, AC-06, AC-11, AC-12, AC-13, AC-15, AC-16, AC-23 | Cada passo conferido com o protótipo aprovado | qa |

## Cobertura dos ACs
| AC | Construído em | Testado em |
|---|---|---|
| AC-01 | T-03, T-12 | T-13, T-18 |
| AC-02 | T-01, T-02 | T-13 |
| AC-03 | T-01, T-02 | T-13 |
| AC-04 | T-01, T-03 (regras atuais de `moveIn` sem mudança) | T-14, T-18 |
| AC-05 | T-01, T-03 (regras atuais) | T-14, T-18 |
| AC-06 | T-03 (seletor de coluna lê `board.columns`) | T-14, T-18 |
| AC-07 | T-02, T-03 (validação atual de move/route.ts:15) | T-14 |
| AC-08 | T-03 (regra atual de tasks.ts:63) | T-14 |
| AC-09 | T-03 (regra atual de tasks.ts:160) | T-14 |
| AC-10 | T-05 | T-14 |
| AC-11 | T-03, T-12 | T-14, T-18 |
| AC-12 | T-03 (arrastar atual, sem formulário) | T-14, T-18 |
| AC-13 | T-06, T-07, T-09, T-10 | T-15, T-18 |
| AC-14 | T-07, T-10 | T-15 |
| AC-15 | T-07, T-09, T-10 | T-15, T-18 |
| AC-16 | T-06, T-07, T-09, T-10 | T-15, T-18 |
| AC-17 | T-06, T-07, T-10 | T-15, T-17 |
| AC-18 | T-08, T-10 | T-16 |
| AC-19 | T-08, T-10 | T-16, T-17 |
| AC-20 | T-01, T-07 | T-15 |
| AC-21 | T-02 | T-13 |
| AC-22 | T-01, T-02 | T-13 |
| AC-23 | T-07, T-11 | T-17, T-18 |

AC-03, AC-07, AC-08, AC-09, AC-20 e AC-22 não mudam tela: são provados só por teste automático (T-13, T-14, T-15). [confirmed] (handoff 05: "AC-03, 07, 08, 09, 20, 22 sem mudança de tela; ficam para o plano")

## Protótipo
- [prototype/index.html](prototype/index.html): aprovado sem o contador "N/10". Decisões do usuário ao revisá-lo ("Aceito todas", perguntas 1 a 8): Bloqueada em ocre; card só com iniciais de 2 letras e nome completo ao passar o mouse, inclusive no "+2"; campo "Pessoas" depois de "Prazo" e antes de "Tags"; placeholder e opção de nova pessoa como desenhados; ordem de inclusão; `maxlength` 60 e campo desabilitado com 10 pessoas; nome repetido ignorado em silêncio; nenhum destaque extra na Bloqueada. [confirmed] (request.md "Mensagens posteriores", 2026-12-02: "Aceito todas"; "Aprovar protótipo")

## Riscos
- Migration só roda por `npm run db:migrate` (ou seed/reset); o app não migra ao subir. Um banco não migrado quebra ao ler `is_blocked`. Mantido assim (resposta à pergunta 3): a entrega diz para rodar `npm run db:migrate`, que é a "migração aplicada" de AC-02. [confirmed] (src/server/db/migrate.ts; nenhuma chamada de `migrateToLatest` fora de seed, CLI e testes)
- No Postgres o migrator roda cada migration numa transação; o passo de dados não deve abrir outra transação dentro dela. O developer usa o `db` recebido em `up`. [inferred] (comportamento do Kysely Migrator; stack.md "escritas em várias tabelas em `db.transaction()`")
- Maiúsculas/minúsculas comparadas em JavaScript e gravadas em `name_key`, não por `lower()` ou collation do banco, para dar o mesmo resultado em SQLite e Postgres. [inferred] (stack.md: sem SQL cru; SQLite e Postgres diferem em collation)
- Em tags, o zod conta o tamanho da lista antes de tirar repetidos (route.ts:16 e tasks.ts:102); em pessoas a contagem é depois (pergunta 2), então T-08 não pode copiar o `.max()` das tags: precisa tirar repetidos pela chave antes de contar. [confirmed] (código; request.md 2026-12-02)
- `Task` ganha `people`: Copilot, Hoje, paleta e mocks que montam `Task` podem pedir ajuste de tipo; nenhum comportamento deles muda. [inferred] (src/server/copilot/*, src/server/services/today.ts usam `Task`)
- Diário: tarefas em Bloqueada vão para "hoje", não para "bloqueios". Fora do escopo, aceito na spec. [confirmed] (spec "Riscos"; standup.ts:22-25)
- `PATCH /api/tasks/[id]` com coluna de outro quadro responde 500 (dúvida do as-is); AC-07 cobre só `/move`. Não corrigido aqui. [confirmed] (as-is.md "Dúvidas"; spec AC-07)
- Uma Bloqueada por quadro é garantida no código (T-02, T-03), sem índice único parcial no banco, para não depender de recurso específico. [inferred] (stack.md "Restrições")

## Decisões
- [0009-blocked-column-ochre-default](../../decisions/0009-blocked-column-ochre-default.md): a Bloqueada criada (quadro novo, migração, seed) é ocre; a aproveitada mantém a cor.
- [0010-people-limits-locked-on-screen](../../decisions/0010-people-limits-locked-on-screen.md): a tela trava os limites (60 caracteres, campo desabilitado com 10), sem contador; o servidor valida de novo e conta as 10 depois de tirar repetidos (pergunta 2).
- [0011-duplicate-person-ignored-silently](../../decisions/0011-duplicate-person-ignored-silently.md): nome repetido na atividade (ignorando maiúsculas/minúsculas e espaços nas pontas; acentos contam, pergunta 5) é ignorado sem aviso; vale o nome digitado na primeira vez.
- [0012-people-in-added-order](../../decisions/0012-people-in-added-order.md): pessoas aparecem na ordem de inclusão, no card e na edição.
- [0013-blocked-column-flag-not-name](../../decisions/0013-blocked-column-flag-not-name.md): a Bloqueada é reconhecida por uma marca na coluna, não pelo nome; regras de aproveitamento da Q11 da spec.
- [0014-portable-people-storage](../../decisions/0014-portable-people-storage.md): pessoas em `people` + `task_people`, com `name_key` única calculada na aplicação.
- [0015-blocked-migration-idempotent](../../decisions/0015-blocked-migration-idempotent.md): a migração da Bloqueada é idempotente por quadro, guiada pela marca; quadro sem coluna concluída recebe a Bloqueada no fim (pergunta 4).
- [0016-new-task-skips-blocked-column](../../decisions/0016-new-task-skips-blocked-column.md): tarefa criada sem coluna vai para a primeira coluna não concluída que não seja a Bloqueada; só cai nela se não houver outra (pergunta 1).

## Conhecimento a atualizar
- `modules/kanban/status.md`: sem requisitos de PRD (o kanban não tem PRD); registrar como funcionando "pessoas na atividade" e "coluna Bloqueada" (PROP-01 a PROP-10 da spec) e, como aberto, renomear/excluir pessoas e o diário sem ligação com Bloqueada.
- `modules/kanban/as-is.md`: "Dados" (`people`, `task_people`, `columns.is_blocked`), "Regras encontradas no código" (5 colunas padrão, limites de pessoas) e "Testes".
- `decisions/`: 0009 a 0016 passam a `accepted` no gate.

## Fora do plano
- Copilot, Hoje, diário e shell: nada muda neles. [confirmed] (spec "Fora do escopo")
- Motivo do bloqueio; tela para renomear ou excluir pessoas; filtrar por pessoa; notificar; usuários e login; criar, excluir ou reordenar colunas em geral; PRD do kanban. [confirmed] (spec "Fora do escopo")
- Contador "N/10" no campo. [confirmed] (request.md: protótipo aprovado "sem o contador N/10")
- Corrigir o 500 do `PATCH /api/tasks/[id]` com coluna de outro quadro. [confirmed] (as-is.md "Dúvidas"; não está na spec)

## Respostas do usuário
- 2026-12-02 · Perguntas 1 a 8 do protótipo → "Aceito todas"
- 2026-12-02 · Gate do protótipo → "Aprovar protótipo" (sem o contador N/10)
- 2026-12-02 · Perguntas 1 a 5 do plano v1 → "Aceito todas" (aplicadas na v2: T-02, T-05, T-06, T-08, T-10, T-13 a T-17; decisões 0010, 0011, 0015 e 0016)

## Perguntas em aberto
- [x] 1. Tarefa criada sem coluna, num quadro em que a Bloqueada aproveitada é a primeira coluna não concluída: ela cai na Bloqueada? Resposta: não; vai para a primeira coluna não concluída que não seja a Bloqueada (só cai nela se não houver outra). [confirmed] (request.md 2026-12-02: "Aceito todas") → T-05, T-14, decisão 0016
- [x] 2. O limite de 10 pessoas conta antes ou depois de tirar os repetidos? Resposta: depois ("Ana" duas vezes + 9 outras é aceito). [confirmed] (request.md 2026-12-02: "Aceito todas") → T-08, T-16, decisão 0010
- [x] 3. A migração roda pelo comando atual (`npm run db:migrate`), sem o app migrar sozinho ao subir? Resposta: sim; a entrega diz para rodá-lo. [confirmed] (request.md 2026-12-02: "Aceito todas") → Riscos
- [x] 4. Quadro sem coluna concluída: onde a migração põe a Bloqueada? Resposta: no fim do quadro. [confirmed] (request.md 2026-12-02: "Aceito todas") → T-02, T-13, decisão 0015
- [x] 5. Na comparação de nomes de pessoa, acentos contam ("Ana" × "Aná")? Resposta: contam (pessoas diferentes); compara só maiúsculas/minúsculas e espaços nas pontas. [confirmed] (request.md 2026-12-02: "Aceito todas") → T-06, T-10, T-15, T-17, decisão 0011

Nenhuma pergunta em aberto.
