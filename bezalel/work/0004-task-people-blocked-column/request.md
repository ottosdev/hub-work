---
demand: 0004-task-people-blocked-column
created: 2026-12-02
kind: feature
modules: [kanban]
state: evals
---

# 0004 · Pessoas na atividade e coluna Bloqueada no Kanban

## Como o usuário escreveu
> preciso que quando eu for cadastrar uma atividade tenha um cadastro de pessoas para aquela ativade. Também quero por uma nova coluna se aquela atividade esta bloqueada e eu movo o card

## Triagem
- **Tipo:** feature, porque pede comportamento novo (pessoas na atividade e uma coluna nova) que o código não tem. [inferred] ([kanban/as-is.md](../../knowledge/modules/kanban/as-is.md) "Dados": nenhuma tabela ou campo de pessoa; colunas só Backlog, Em progresso, Revisão, Concluído)
- **Módulo principal:** kanban. [confirmed] ([knowledge/index.md](../../knowledge/index.md): "Quadros (projetos) com colunas, tarefas, tags e checklist")
- **Também toca:** nenhum outro módulo no escopo. Copilot, Hoje, diário (standup) e shell ficam fora, por decisão do usuário (ver "Mensagens posteriores"). Se a spec achar que algum deles quebra com a mudança (por exemplo, lista de colunas fixa no Copilot ou no Hoje), registrar como risco, sem alterar o módulo. [confirmed] (resposta do usuário em 2026-12-02)
- **Escopo decidido:** só kanban, uma demanda só (sem divisão); coluna Bloqueada em quadros novos e existentes. [confirmed] (resposta do usuário em 2026-12-02)
- **Requisitos do PRD envolvidos:** nenhum; o kanban não tem PRD. Os requisitos COP-R01 e COP-R10 do Copilot tocam a criação e a edição de atividade.
- **Estado do módulo agora:** in-progress, sem PRD ([status.md](../../knowledge/modules/kanban/status.md)).
- **Chunks para ler primeiro:** o kanban não tem chunks. Ler [as-is.md](../../knowledge/modules/kanban/as-is.md) ("Dados", "Regras encontradas no código", "Dúvidas") e [copilot/prd.md](../../knowledge/modules/copilot/prd.md) (COP-R10, COP-RL12).

## Riscos vistos na triagem
- O PRD do kanban não existe, então não há requisito aprovado para ancorar a spec. O usuário aceitou seguir direto para a spec; o analista deve registrar que a spec não tem requisito de PRD para citar e propor requisitos novos na própria spec. [confirmed] (status.md: "Sem PRD ainda"; resposta do usuário)
- O pedido junta duas entregas: (a) pessoas da atividade e (b) coluna Bloqueada. O usuário decidiu manter numa demanda só; a spec cobre as duas e o plano deve separar as tarefas. [confirmed] (resposta do usuário)
- "Cadastro de pessoas" é ambíguo: pode ser uma lista própria de pessoas reaproveitada entre atividades, ou nomes digitados dentro de cada atividade; e falta saber quais dados (nome, papel, contato), se é obrigatório e se as pessoas aparecem no card. [gap] (a frase do usuário não responde)
- O contexto diz uso por uma pessoa só e multiusuário "não agora"; o cadastro de pessoas não deve ser confundido com usuários ou login (módulo auth). [inferred] (context.md "Público")
- "Coluna bloqueada" é ambígua: coluna nova no quadro (como Backlog ou Revisão) ou marca de bloqueio. O usuário diz "coluna" e "movo o card", o que sugere coluna. Também falta saber: só em quadros novos ou também nos existentes; posição entre as colunas; se pede motivo do bloqueio; se entra na contagem de abertas. [gap] (pedido do usuário; as-is.md "Regras encontradas no código")
- Hoje não há como criar, excluir ou reordenar colunas, e só quadros novos recebem as 4 colunas padrão; quadros existentes precisariam de migração ou de nova função. [confirmed] (as-is.md "Dúvidas": "Não há como editar/excluir quadro, nem criar/excluir/reordenar colunas"; boards.ts:33)
- Regras de coluna dependem de `is_done` e de `prev_column_id`; uma coluna Bloqueada precisa de regra própria ao concluir ou reabrir. [inferred] (as-is.md: tasks.ts:59-64, 152-166)
- Portabilidade SQLite e Postgres: nova tabela ou coluna só com tipos portáveis. [confirmed] (context.md "Restrições")
- Copilot e Today podem precisar reconhecer a coluna e as pessoas (por exemplo, mover para Bloqueada em COP-R10). Decidir na spec se entra ou fica fora. [inferred] (copilot/prd.md COP-R10)
- Possível ligação com os "bloqueios" do diário (standup); não está pedida. [gap] (standup no índice)

## Mensagens posteriores
- 2026-12-02 · O usuário respondeu à triagem (literal, das opções oferecidas):
  - PRD do Kanban: "Seguir direto para a spec" (risco de não haver PRD aprovado do Kanban aceito pelo usuário).
  - Divisão: "Manter numa demanda só".
  - Quadros: "Novos e existentes".
  - Outros módulos (Copilot, Hoje, diário): "Não, só no Kanban".
  - Ainda em aberto para o analista perguntar: o que é o "cadastro de pessoas" (lista própria ou nomes dentro da atividade; quais dados), posição da coluna Bloqueada, motivo do bloqueio, regras de `is_done`/`prev_column_id`, contagem de abertas, como migrar quadros existentes.
- 2026-12-02 · O usuário respondeu às 10 perguntas abertas da spec v1 (literal): "Aceito todas" (todas as sugestões do analista, perguntas 1 a 10).
- 2026-12-02 · spec v2 aprovada pelo usuário ("pode aprovar"; Q11 e os textos MSG-03 e MSG-04 aceitos como estão no gate).
- 2026-12-02 · O usuário respondeu às 8 perguntas do protótipo (literal): "Aceito todas" (todas as sugestões do arquiteto, perguntas 1 a 8).
- 2026-12-02 · prototype approved by the user ("Aprovar protótipo"), sem o contador N/10.
- 2026-12-02 · O usuário respondeu às 5 perguntas abertas do plano v1 (literal): "Aceito todas" (todas as sugestões do arquiteto, perguntas 1 a 5).
- 2026-12-02 · plan v2 approved by the user ("Aprovar plano"); decisões 0009 a 0016 aceitas.
- 2026-12-02 · O usuário respondeu ao fim da construção (literal): Postgres: "Aceito o risco por ora" (`npm run test:pg` não rodou, Docker desligado; pendência para o /bezalel:done). Iniciais de nomes com mais de uma palavra: "Aceito como está (Recomendado)" (primeira e última palavra).
- 2026-12-02 · build finished: 18 tasks, 68 tests passing, 23 of 23 ACs covered; test:pg not run (risk accepted by the user).
