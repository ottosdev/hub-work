---
demand: 0004-task-people-blocked-column
modules: [kanban]
updated: 2026-12-02
version: 2
approved: true
approved_on: 2026-12-02
chunks: []
---

# 0004 · Pessoas na atividade e coluna Bloqueada no Kanban: spec

## Resumo
Ao criar ou editar uma atividade (tarefa) do Kanban, o usuário pode informar as pessoas daquela atividade, escolhendo de uma lista própria de pessoas ou digitando um nome novo. Todo quadro, novo ou existente, ganha uma coluna "Bloqueada", e o usuário marca uma atividade como bloqueada movendo o card para ela. [confirmed] (request.md; respostas do usuário em 2026-12-02)

Aviso: o kanban não tem PRD nem chunks. Esta spec não tem requisito aprovado para citar; ela se apoia no pedido, nas respostas do usuário e no [as-is.md](../../knowledge/modules/kanban/as-is.md), e propõe os requisitos novos na seção "Regras de negócio" (PROP-xx). Risco aceito pelo usuário. [confirmed] (request.md "Mensagens posteriores", 2026-12-02: "Seguir direto para a spec")

## Dentro do escopo
- **(a) Pessoas da atividade:** informar pessoas ao criar e ao editar uma atividade do Kanban; ver e remover essas pessoas na edição. [confirmed] (request.md: "quando eu for cadastrar uma atividade tenha um cadastro de pessoas para aquela ativade")
- As pessoas formam uma lista própria, reaproveitada entre atividades; uma pessoa nova entra na lista ao digitar um nome novo na atividade, sem tela separada. [confirmed] (resposta do usuário 2026-12-02: "Aceito todas", Q1)
- Pessoa tem só nome (1 a 60 caracteres); até 10 pessoas por atividade; informar pessoa é opcional. [confirmed] (resposta do usuário 2026-12-02: "Aceito todas", Q2, Q3)
- O card do quadro mostra as pessoas: até 3 (iniciais ou nomes curtos, forma no protótipo) e "+N" para o resto. [confirmed] (resposta do usuário 2026-12-02: "Aceito todas", Q4)
- **(b) Coluna Bloqueada:** uma coluna nova "Bloqueada" em cada quadro; mover o card para ela e tirá-lo dela pelo arrastar e pela edição, como nas outras colunas. [confirmed] (request.md: "quero por uma nova coluna se aquela atividade esta bloqueada e eu movo o card")
- Quadros novos já nascem com a coluna Bloqueada, entre "Revisão" e "Concluído". [confirmed] (resposta do usuário 2026-12-02: "Novos e existentes"; "Aceito todas", Q5)
- Quadros existentes recebem a coluna Bloqueada uma única vez, logo antes da coluna concluída, sem perder tarefas, posições, números nem histórico de conclusão. Se o quadro já tiver uma coluna chamada "Bloqueada", essa coluna passa a ser a coluna Bloqueada e nenhuma outra é criada. [confirmed] (resposta do usuário 2026-12-02: "Novos e existentes"; "Aceito todas", Q5, Q10); [inferred] "sem perder" (o pedido é acrescentar uma coluna, não mudar as outras)
- Toda tabela ou coluna nova no banco usa só tipos portáveis SQLite e Postgres (sem JSON, enum nativo ou SQL cru). [confirmed] (context.md "Restrições")
- O texto de ajuda da criação de quadro passa a citar a coluna Bloqueada. [inferred] (src/features/projects/ProjectsView.tsx:77 lista as colunas padrão)
- O seed do banco de exemplo cria a coluna Bloqueada nos seus quadros. [inferred] (src/server/db/seed.ts:8-10 cria colunas próprias; sem ajuste, o exemplo nasce sem Bloqueada)

## Fora do escopo
- Copilot (criar, editar ou mover atividade para Bloqueada por linguagem natural, informar pessoas por texto): fora por decisão do usuário; riscos abaixo. [confirmed] (resposta do usuário em 2026-12-02: "Não, só no Kanban")
- Hoje, diário (standup) e shell: fora por decisão do usuário; riscos abaixo. [confirmed] (resposta do usuário em 2026-12-02)
- Motivo do bloqueio: mover para Bloqueada não pede nem guarda motivo. [confirmed] (resposta do usuário 2026-12-02: "Aceito todas", Q6)
- Tela ou lista para renomear ou excluir pessoas: fica para uma demanda futura do kanban. [confirmed] (resposta do usuário 2026-12-02: "Aceito todas", Q9)
- Usuários, login ou permissões: a pessoa da atividade não é usuário do sistema nem faz login (módulo auth). [inferred] (context.md "Público": uma pessoa só; multiusuário "não agora")
- Criar, excluir ou reordenar colunas em geral pelo usuário: o pedido é só a coluna Bloqueada. [inferred] (as-is.md "Dúvidas": não há criar/excluir/reordenar colunas)
- Filtrar o quadro por pessoa e notificar pessoas: não pedidos. [inferred] (request.md)
- Ligar a coluna Bloqueada aos "bloqueios" do diário (hoje vêm da tag `bloqueio`): não pedido; fica para uma demanda futura do diário, se o usuário quiser. [inferred] (src/server/services/standup.ts:25)
- Escrever o PRD do kanban: fica para uma demanda de conhecimento do kanban. [inferred] (status.md "Sem PRD ainda")

## Regras de negócio
O kanban não tem chunks; a coluna "Chunk" cita o as-is (arquivo e linha) ou "proposta". Regras PROP-xx são propostas desta spec; as confirmadas pelo usuário citam a resposta.

| Regra | O que significa para esta demanda | Chunk |
|---|---|---|
| as-is boards.ts:33 | Quadro novo nasce com Backlog, Em progresso, Revisão, Concluído (só Concluído com `is_done`). Passa a nascer com Backlog, Em progresso, Revisão, Bloqueada, Concluído. [confirmed] (código; resposta Q5) | — (as-is.md "Regras encontradas no código") |
| as-is tasks.ts:59-64 | Entrar na coluna concluída grava `done_at` e `prev_column_id`; sair limpa `done_at`. Bloqueada não é concluída, então entrar ou sair dela de/para colunas não concluídas não mexe em `done_at`. [inferred] (código: regra depende só de `is_done`) | — (as-is.md) |
| as-is tasks.ts:152-166 | Concluir/reabrir volta para `prev_column_id` (se não concluída) ou a primeira coluna não concluída. Vale igual para Bloqueada (PROP-08). [confirmed] (código; resposta Q8) | — (as-is.md) |
| as-is tasks.ts:88 | Tarefa criada sem coluna vai para a primeira coluna não concluída (Backlog). Bloqueada fica depois de Backlog, então não vira o destino padrão. [inferred] (código + PROP-04) | — (as-is.md) |
| as-is move/route.ts:15 | Mover para coluna de outro quadro → 400 "Coluna inválida para este quadro". Vale também para Bloqueada. [confirmed] | — (as-is.md) |
| as-is api/tasks/route.ts:8-17 | Validações atuais da tarefa (título 1-200 etc.) seguem iguais; as pessoas ganham validação própria no mesmo esquema das tags (lista de textos com limite de tamanho e quantidade). [confirmed] validações atuais; [inferred] forma (route.ts:16) | — (as-is.md) |
| as-is http.ts:21-23 | Erro de validação do corpo responde 400 com `code: "VALIDATION"` e texto gerado pelo validador; as pessoas seguem o mesmo padrão, sem mensagem nova. [inferred] (src/server/http.ts:21-23; tags já funcionam assim) | — (código) |
| context.md "Restrições" | Só tipos portáveis SQLite ↔ Postgres; a lista de pessoas não pode ser guardada como JSON numa coluna (tabela de pessoas e tabela de ligação com a tarefa). [confirmed] restrição; [inferred] forma | — (context.md) |
| PROP-01 | Uma atividade tem zero ou mais pessoas; informar pessoa é opcional. [confirmed] (resposta do usuário 2026-12-02, Q3) | proposta |
| PROP-02 | Lista própria de pessoas, reaproveitada entre atividades; pessoa nova criada ao digitar nome novo na atividade, sem tela separada. Pessoa tem só nome, de 1 a 60 caracteres (após tirar espaços das pontas); até 10 pessoas por atividade; nome repetido na mesma atividade conta uma vez. [confirmed] (resposta do usuário 2026-12-02, Q1, Q2); [inferred] repetido conta uma vez (tags: tasks.ts:102) | proposta |
| PROP-03 | Todo quadro tem exatamente uma coluna Bloqueada, identificável pelo sistema mesmo se o usuário renomeá-la (não só pelo nome). [inferred] (PATCH /api/columns/[id] já permite renomear a coluna: as-is.md "Ações e endpoints") | proposta |
| PROP-04 | Nome "Bloqueada"; posição entre "Revisão" e "Concluído" em quadro novo; em quadro existente, logo antes da coluna concluída. [confirmed] (resposta do usuário 2026-12-02, Q5) | proposta |
| PROP-05 | Tarefa em Bloqueada conta como aberta (não concluída) nas contagens do quadro e de Projetos. [confirmed] (resposta do usuário 2026-12-02, Q7) | proposta |
| PROP-06 | Sem motivo do bloqueio: mover para Bloqueada é só mover o card. [confirmed] (resposta do usuário 2026-12-02, Q6) | proposta |
| PROP-07 | Aplicar Bloqueada aos quadros existentes uma vez só (idempotente): rodar de novo não cria segunda coluna, mesmo se a Bloqueada foi renomeada. [inferred] (resposta "Novos e existentes" + PROP-03) | proposta |
| PROP-08 | Concluir uma tarefa que está em Bloqueada grava `prev_column_id` = Bloqueada (regra atual); reabrir volta para Bloqueada. [confirmed] (resposta do usuário 2026-12-02, Q8) | proposta |
| PROP-09 | Na migração, se o quadro já tem coluna chamada "Bloqueada", essa coluna é marcada como a Bloqueada do quadro (mantém posição, nome e tarefas) e nenhuma outra é criada; senão, cria-se uma. Comparação de nome e casos extremos em Q11. [confirmed] (resposta do usuário 2026-12-02, Q10); [gap] detalhes (Q11) | proposta |
| PROP-10 | O card mostra até 3 pessoas (iniciais ou nomes curtos) e "+N" para as demais. [confirmed] (resposta do usuário 2026-12-02, Q4) | proposta |

## Critérios de aceite
### (b) Coluna Bloqueada
- **AC-01** Quadro novo nasce com Bloqueada [confirmed] (resposta do usuário 2026-12-02: "Novos e existentes", Q5; boards.ts:33)
  - Dado que não existe quadro com chave "TST"
  - Quando o usuário cria o quadro "Teste" com chave "TST"
  - Então o quadro tem 5 colunas, nesta ordem: Backlog, Em progresso, Revisão, Bloqueada, Concluído; Bloqueada não é concluída e Concluído é a única concluída.
- **AC-02** Quadro existente recebe Bloqueada [confirmed] (resposta do usuário 2026-12-02: "Novos e existentes", Q5)
  - Dado o quadro existente "API" com 4 colunas (Backlog, Em progresso, Revisão, Concluído), sem coluna chamada "Bloqueada", a tarefa API-12 em "Em progresso", posição 2048, e API-3 em "Concluído" com `done_at` gravado
  - Quando a aplicação sobe após a entrega (migração aplicada)
  - Então "API" tem 5 colunas, com uma Bloqueada vazia logo antes de "Concluído"; API-12 continua em "Em progresso" na mesma posição; API-3 continua em "Concluído" com o mesmo `done_at`; o próximo número do quadro não muda.
- **AC-03** Migração idempotente [inferred] (PROP-07)
  - Dado o quadro "API" já com a coluna Bloqueada
  - Quando a migração ou a inicialização roda de novo
  - Então "API" continua com uma única coluna Bloqueada.
- **AC-04** Mover card para Bloqueada [confirmed] (request.md: "eu movo o card")
  - Dado a tarefa API-12 em "Em progresso", sem `done_at`
  - Quando o usuário arrasta o card para Bloqueada
  - Então API-12 aparece em Bloqueada, continua sem `done_at` e o card permanece lá após recarregar a página.
- **AC-05** Tirar card de Bloqueada [confirmed] (request.md; as-is tasks.ts:59-64)
  - Dado API-12 em Bloqueada
  - Quando o usuário arrasta o card para "Em progresso"
  - Então API-12 aparece em "Em progresso", sem `done_at`.
- **AC-06** Mover para Bloqueada pela edição [inferred] (a edição já permite trocar de coluna: PATCH /api/tasks/[id] com `columnId`, as-is.md)
  - Dado API-12 em "Revisão"
  - Quando o usuário abre a edição, escolhe a coluna Bloqueada e salva
  - Então API-12 fica em Bloqueada.
- **AC-07** Bloqueada de outro quadro é rejeitada [confirmed] (as-is move/route.ts:15)
  - Dado API-12 no quadro "API" e a coluna Bloqueada do quadro "WEB"
  - Quando chega `PATCH /api/tasks/{id de API-12}/move` com a coluna Bloqueada de "WEB"
  - Então a resposta é 400 com "Coluna inválida para este quadro" e API-12 não muda de coluna.
- **AC-08** Concluir a partir de Bloqueada [confirmed] (resposta do usuário 2026-12-02, Q8; tasks.ts:63)
  - Dado API-12 em Bloqueada
  - Quando o usuário conclui a tarefa (toggle-done)
  - Então API-12 vai para "Concluído" com `done_at` gravado e `prev_column_id` = Bloqueada.
- **AC-09** Reabrir tarefa que estava em Bloqueada [confirmed] (resposta do usuário 2026-12-02, Q8; tasks.ts:160)
  - Dado API-12 em "Concluído" com `prev_column_id` = Bloqueada
  - Quando o usuário reabre a tarefa
  - Então API-12 volta para Bloqueada e `done_at` fica vazio.
- **AC-10** Tarefa nova não cai em Bloqueada [inferred] (as-is tasks.ts:88; PROP-04)
  - Dado o quadro "API" com Bloqueada
  - Quando o usuário cria a tarefa "Nova" sem escolher coluna
  - Então "Nova" vai para Backlog.
- **AC-11** Bloqueada conta como aberta [confirmed] (resposta do usuário 2026-12-02, Q7)
  - Dado o quadro "API" com 3 tarefas abertas (1 em Backlog, 1 em Em progresso, 1 em Bloqueada) e 1 em Concluído
  - Quando o usuário abre a tela Projetos
  - Então o quadro "API" mostra 3 abertas e a barra segmentada inclui o segmento de Bloqueada com 1 [inferred] barra (ProjectsView mostra todas as colunas).
- **AC-12** Sem motivo do bloqueio [confirmed] (resposta do usuário 2026-12-02, Q6)
  - Dado API-12 em "Em progresso"
  - Quando o usuário arrasta o card para Bloqueada
  - Então o card vai direto para Bloqueada, sem pedir motivo nem abrir formulário.
- **AC-21** Coluna "Bloqueada" que já existia é aproveitada [confirmed] (resposta do usuário 2026-12-02, Q10)
  - Dado o quadro existente "OPS" cujas colunas são Backlog, Em progresso, "Bloqueada" (era "Revisão", renomeada à mão, não concluída) e Concluído, com a tarefa OPS-5 em "Bloqueada"
  - Quando a migração roda
  - Então "OPS" continua com 4 colunas; a coluna "Bloqueada" existente passa a ser a Bloqueada do quadro, na mesma posição, e OPS-5 continua nela.
- **AC-22** Bloqueada renomeada continua reconhecida [inferred] (PROP-03, PROP-07)
  - Dado o quadro "API" cuja coluna Bloqueada foi renomeada para "Impedida"
  - Quando a migração ou a inicialização roda de novo
  - Então "API" não ganha outra coluna Bloqueada; "Impedida" continua sendo a Bloqueada do quadro.

### (a) Pessoas da atividade
- **AC-13** Criar atividade com pessoas novas [confirmed] (request.md; resposta do usuário 2026-12-02, Q1, Q2)
  - Dado o quadro "API" e a lista de pessoas vazia
  - Quando o usuário cria a tarefa "Ajustar timeout" e digita as pessoas "Ana" e "Bruno"
  - Então, ao abrir a tarefa, ela mostra "Ana" e "Bruno", também após recarregar a página; "Ana" e "Bruno" passam a existir na lista de pessoas.
- **AC-14** Atividade sem pessoas [confirmed] (resposta do usuário 2026-12-02, Q3)
  - Dado o quadro "API"
  - Quando o usuário cria a tarefa "Sem dono" sem informar pessoa
  - Então a tarefa é criada normalmente, sem pessoas.
- **AC-15** Editar pessoas [confirmed] (request.md "cadastrar"; a edição já existe: as-is.md "Sheet de edição")
  - Dado a tarefa API-12 com "Ana"
  - Quando o usuário remove "Ana", adiciona "Carla" e salva
  - Então API-12 mostra só "Carla"; "Ana" continua na lista de pessoas.
- **AC-16** Reaproveitar pessoa já cadastrada [confirmed] (resposta do usuário 2026-12-02, Q1)
  - Dado que "Ana" já está na lista (informada na tarefa API-12)
  - Quando o usuário cria a tarefa API-13 e começa a digitar "An"
  - Então "Ana" aparece como opção e, escolhida, API-13 fica ligada à mesma pessoa; a lista continua com uma só "Ana".
- **AC-17** Pessoa repetida na mesma atividade [inferred] (mesmo tratamento das tags: duplicadas são removidas, tasks.ts:102)
  - Dado a edição de API-12
  - Quando o usuário informa "Ana" duas vezes e salva
  - Então API-12 mostra "Ana" uma vez só.
- **AC-18** Limite do nome [confirmed] limites (resposta do usuário 2026-12-02, Q2); [inferred] resposta 400 `VALIDATION` (http.ts:21-23)
  - Dado a edição de API-12
  - Quando o usuário salva com uma pessoa de nome com 60 caracteres
  - Então o salvamento funciona e a pessoa aparece com o nome completo.
  - Quando o usuário salva com uma pessoa de nome vazio (ou só espaços) ou com 61 caracteres
  - Então o salvamento é recusado (400, `code: "VALIDATION"`), e as pessoas de API-12 não mudam.
- **AC-19** Limite de pessoas por atividade [confirmed] limite (resposta do usuário 2026-12-02, Q2); [inferred] resposta 400 `VALIDATION` (http.ts:21-23)
  - Dado a edição de API-12
  - Quando o usuário salva com 10 pessoas distintas
  - Então o salvamento funciona e API-12 tem 10 pessoas.
  - Quando o usuário salva com 11 pessoas distintas
  - Então o salvamento é recusado (400, `code: "VALIDATION"`), e as pessoas de API-12 não mudam.
- **AC-20** Excluir tarefa leva as ligações [inferred] (cascata atual de tags e checklist: as-is.md "Testes"); [confirmed] "Ana" continua na lista (resposta Q1)
  - Dado API-12 com "Ana"
  - Quando o usuário exclui API-12
  - Então a ligação API-12 ↔ "Ana" some; "Ana" continua disponível para outras tarefas.
- **AC-23** Pessoas no card [confirmed] (resposta do usuário 2026-12-02, Q4)
  - Dado API-12 com "Ana" e "Bruno", e API-13 com "Ana", "Bruno", "Carla", "Davi" e "Eva"
  - Quando o usuário olha o quadro
  - Então o card de API-12 mostra as 2 pessoas; o card de API-13 mostra 3 pessoas e "+2" (iniciais ou nomes curtos, forma no protótipo); o card sem pessoas não mostra nada de pessoas.

## Mensagens e textos
Não há chunk do kanban; os textos abaixo vêm do código atual e seguem iguais, ou são derivados das respostas do usuário.

| Código | Texto | Chunk |
|---|---|---|
| MSG-01 | "Coluna inválida para este quadro" | — (src/app/api/tasks/[id]/move/route.ts:15, texto atual) |
| MSG-02 | "Bloqueada" (nome da coluna) | — [confirmed] (resposta do usuário 2026-12-02, Q5) |
| MSG-03 | Texto atual "Cria um quadro com Backlog, Em progresso, Revisão e Concluído." passa a "Cria um quadro com Backlog, Em progresso, Revisão, Bloqueada e Concluído." | — [inferred] (src/features/projects/ProjectsView.tsx:77, texto atual + ordem da Q5); confirmar no gate |
| MSG-04 | "Pessoas" (rótulo do campo na criação e na edição) | — [inferred] (request.md: "cadastro de pessoas"); confirmar no gate |
| MSG-05 | "+N" (pessoas além das 3 mostradas no card) | — [confirmed] (resposta do usuário 2026-12-02, Q4) |
| — | Erros de validação de pessoas: sem texto novo; seguem o formato atual do servidor (400, `code: "VALIDATION"`). | — [inferred] (src/server/http.ts:21-23) |

## Telas
- **Quadro (`/quadros/[id]`):** mostra a coluna Bloqueada, entre "Revisão" e "Concluído" nos quadros novos, com seus cards e contagem, como as demais; aceita arrastar para dentro e para fora, sem pedir motivo. O card mostra até 3 pessoas e "+N". [confirmed] coluna e arrastar (request.md); [confirmed] posição, sem motivo, pessoas no card (resposta do usuário 2026-12-02, Q4, Q5, Q6)
- **Criar atividade e Sheet de edição:** novo campo "Pessoas": digitar um nome (com sugestões da lista de pessoas ao digitar), escolher uma pessoa existente ou criar uma nova com o nome digitado, ver e remover; entra no aviso "Alterações não salvas" como os outros campos. A escolha de coluna na edição inclui Bloqueada. [confirmed] campo e lista própria (request.md; resposta Q1, Q2); [inferred] "Alterações não salvas" (as-is.md "Telas e rotas")
- **Projetos (`/projetos`):** a barra segmentada e a legenda passam a incluir Bloqueada; tarefas em Bloqueada contam como abertas; o texto de ajuda da criação de quadro cita Bloqueada. [confirmed] abertas (resposta Q7); [inferred] barra e texto (ProjectsView.tsx:77; as-is.md "Telas e rotas")
- **Sem tela de cadastro de pessoas separada** nesta demanda. [confirmed] (resposta do usuário 2026-12-02, Q1, Q9)

## Riscos (módulos fora do escopo)
- **Diário (standup):** "Preencher pelas tarefas" põe em "hoje" toda tarefa aberta em coluna não concluída que não seja a primeira; tarefas em Bloqueada vão aparecer em "hoje", não em "bloqueios", que só lê a tag `bloqueio`. [confirmed] (src/server/services/standup.ts:22-25) Sem mudança aqui, por decisão do usuário.
- **Hoje:** a tela lista as colunas de cada quadro com contagem; Bloqueada aparece automaticamente. [inferred] (src/server/services/today.ts:23)
- **Copilot:** COP-R10 permite mudar a coluna por linguagem natural; pode mover para Bloqueada se achar a coluna pelo nome, sem regra própria. Não informa pessoas. COP-RL12 continua válido. [inferred] (copilot/prd.md COP-R10, COP-RL12)
- **Seed:** `src/server/db/seed.ts:8-10` cria colunas próprias; entra no escopo o ajuste para nascer com Bloqueada. [confirmed] (seed.ts:8-10, 94)
- **Renomear a coluna:** o usuário já pode renomear qualquer coluna; se Bloqueada for reconhecida só pelo nome, renomear quebra a regra. Por isso PROP-03. [confirmed] (as-is.md "Ações e endpoints": PATCH /api/columns/[id])
- **Pessoas sem renomear/excluir:** um nome digitado errado fica na lista de pessoas até uma demanda futura trazer renomear/excluir. [inferred] (resposta Q9)
- **Casos extremos da migração e de nomes iguais:** coluna concluída renomeada para "Bloqueada", duas colunas "Bloqueada" no mesmo quadro, e "ana" × "Ana" na lista de pessoas não estão cobertos pelas respostas. [gap] Ver Q11.

## Mudanças no conhecimento
- Nenhuma (kind: feature). O PRD do kanban e o status ficam para uma demanda de conhecimento do kanban; esta spec só propõe os PROP-xx. [confirmed] (request.md kind: feature)

## Respostas do usuário
- 2026-12-02 · PRD do Kanban → "Seguir direto para a spec"
- 2026-12-02 · Divisão da demanda → "Manter numa demanda só"
- 2026-12-02 · Quadros que recebem a coluna Bloqueada → "Novos e existentes"
- 2026-12-02 · Outros módulos (Copilot, Hoje, diário) → "Não, só no Kanban"
- 2026-12-02 · Perguntas Q1 a Q10 da spec v1 → "Aceito todas" (aceita a sugestão do analista em cada uma; request.md "Mensagens posteriores")

## Perguntas em aberto
- [x] Q1. "Cadastro de pessoas": lista própria ou só nomes dentro de cada atividade? → lista própria, criada ao digitar um nome novo na atividade, sem tela separada (resposta 2026-12-02).
- [x] Q2. Quais dados da pessoa? → só nome, de 1 a 60 caracteres, até 10 pessoas por atividade (resposta 2026-12-02).
- [x] Q3. Informar pessoa é obrigatório? → opcional (resposta 2026-12-02).
- [x] Q4. As pessoas aparecem no card? → sim, até 3 (iniciais ou nomes curtos) e "+N" (resposta 2026-12-02).
- [x] Q5. Posição e nome da coluna Bloqueada? → "Bloqueada", entre "Revisão" e "Concluído"; em quadros existentes, logo antes da coluna concluída (resposta 2026-12-02).
- [x] Q6. Pedir motivo do bloqueio? → não nesta demanda (resposta 2026-12-02).
- [x] Q7. Bloqueada conta como aberta? → sim (resposta 2026-12-02).
- [x] Q8. Concluir de Bloqueada e reabrir? → regra atual: volta para Bloqueada (resposta 2026-12-02).
- [x] Q9. Lugar para renomear/excluir pessoas? → não nesta demanda (resposta 2026-12-02).
- [x] Q10. Coluna "Bloqueada" já existente em quadro antigo? → marcá-la como a Bloqueada; criar só se não existir (resposta 2026-12-02).
- [x] Q11. Comparação de nomes e casos extremos: (a) "ana" e "Ana" são a mesma pessoa? (b) na migração, a coluna "Bloqueada" existente conta se estiver escrita com outra caixa ou espaços ("bloqueada ")? (c) e se a coluna chamada "Bloqueada" for a coluna concluída, ou houver duas com esse nome? Sugestão [inferred]: (a) e (b) comparar ignorando maiúsculas/minúsculas e espaços nas pontas, mantendo o nome como foi digitado na primeira vez; (c) só considerar colunas não concluídas e, se houver mais de uma, usar a primeira pela posição; se a única "Bloqueada" for a concluída, criar uma nova Bloqueada antes dela. Aceita no gate em 2026-12-02: vale a sugestão como está; MSG-03 e MSG-04 também aceitas como estão.
