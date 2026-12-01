---
demand: 0001-copilot-prd
modules: [copilot, kanban, today]
updated: 2026-11-28
version: 2
approved: true
approved_on: 2026-11-28
chunks: []
---

# 0001 · PRD do módulo Copilot: spec

## Resumo
Criar o primeiro PRD do módulo copilot, com o status alinhado e as decisões do usuário registradas, para que a demanda change seguinte (ligar o GitHubModelsProvider real) tenha regras aprovadas. [confirmed] (request.md "Triagem")

## No escopo
- Rascunho de `modules/copilot/prd.md` com requisitos COP-R01 a COP-R08, regras COP-RL01 a COP-RL09, mensagens COP-MSG01 e COP-MSG02 e 1 lacuna aberta. [confirmed] (request.md; handoffs/01-orchestrator.md; respostas do usuário em 2026-11-28)
- Tabela de requisitos do `modules/copilot/status.md` com os mesmos ids, todos `pending`. [confirmed] (regra de demanda knowledge)
- Decisões 0001 a 0005, `proposed`. [confirmed] (usuário em 2026-11-28)

## Fora do escopo
- Ligar o provedor real no código: demanda change seguinte, sem número. [confirmed] (request.md "Riscos")
- Responder se Business/Enterprise melhora o Copilot: demanda question, sem número; fica como lacuna no PRD. [confirmed] (request.md; context.md:38)
- PRDs de kanban e today: o copilot só depende deles. [confirmed] (as-is.md "Depende de")
- Criar chunks: não há fontes externas. [confirmed] (context.md:35)

## Regras de negócio
| Regra | O que significa para esta demanda | Evidência |
|---|---|---|
| COP-RL01, COP-RL03, COP-RL04, COP-RL06 | Entram no PRD como [inferred], tiradas do código atual, para o usuário confirmar no gate. | as-is.md |
| COP-RL02, COP-RL07 | Entram como [confirmed]: quadros reais do Kanban; quadro não encontrado vai para o primeiro. | usuário em 2026-11-28 (pergunta 1); decisão 0005 |
| COP-RL05 | Entra como [confirmed]: limite atingido não cai para o mock. | usuário em 2026-11-28; decisão 0002 |
| COP-RL08, COP-RL09 | Entram como [confirmed]: GitHub Models é o padrão; mock só nos testes, declarando "mock". | usuário em 2026-11-28 (perguntas 2 e 3); decisão 0003 |

## Critérios de aceite
- **AC-01** Todo requisito tem evidência [confirmed] (regra knowledge)
  - Dado o `prd.md` do copilot
  - Quando se lê a tabela Requisitos (8 linhas, COP-R01 a COP-R08)
  - Então cada linha tem uma tag `[confirmed]`, `[inferred]` ou `[gap]` e uma fonte (context.md, as-is.md, request.md ou a fala do usuário de 2026-11-28)
- **AC-02** `chunks` igual ao corpo [confirmed] (regra knowledge)
  - Dado o frontmatter do `prd.md` e desta spec com `chunks: []`
  - Quando se procura um id de chunk no corpo
  - Então nenhum é encontrado
- **AC-03** Status alinhado ao PRD [confirmed] (regra knowledge)
  - Dado o `status.md` do copilot
  - Quando se compara sua tabela Requisitos com a do PRD
  - Então há os mesmos 8 ids, na mesma ordem, todos `pending`; `state` continua `in-progress`; há linhas novas no Histórico datadas 2026-11-28
- **AC-04** Decisões registradas [confirmed] (usuário em 2026-11-28)
  - Dado `bezalel/decisions/`
  - Quando se abrem 0001 a 0005
  - Então cada uma tem `status: proposed`, cita literalmente a fala do usuário de 2026-11-28 e está linkada em "Decisões tomadas" do status
- **AC-05** Respostas da primeira rodada refletidas [confirmed] (usuário em 2026-11-28)
  - Dado o PRD
  - Quando se leem COP-R04 e COP-R05
  - Então COP-R04 diz que o `GITHUB_TOKEN` fica no `.env`, e COP-R05 diz que o limite estourado mostra COP-MSG01 e não usa o mock
- **AC-06** Lacunas realmente abertas [confirmed] (regra knowledge)
  - Dada a seção Lacunas abertas do PRD (1 item: Business/Enterprise)
  - Quando se procura a resposta em context.md, request.md, as-is.md e nos índices dos módulos
  - Então ela não está respondida; a lacuna de context.md:38 continua aberta e sem mudança
- **AC-07** Tabelas íntegras [confirmed] (regra knowledge)
  - Dado o PRD, o status e esta spec
  - Quando se renderiza o markdown
  - Então toda linha de tabela tem o mesmo número de colunas do cabeçalho
- **AC-08** Nada fora do permitido mudou [confirmed] (regra knowledge)
  - Dado o repositório
  - Quando se olham as mudanças desta demanda
  - Então só mudaram prd.md, status.md e index.md do copilot, as decisões 0001 a 0005 e arquivos desta pasta; `approved: false` no PRD; nenhum chunk, fonte, context.md, knowledge/index.md ou outro módulo foi alterado
- **AC-09** Respostas da segunda rodada refletidas [confirmed] (usuário em 2026-11-28, perguntas 1 a 6)
  - Dado o PRD
  - Quando se leem COP-R07, COP-R08, COP-RL02, COP-RL07 a COP-RL09 e a seção Mensagens
  - Então COP-R07 diz "só tokens, sem custo"; COP-R08 diz que a janela abre e mostra COP-MSG02; RL07 usa as chaves dos quadros reais; RL02 manda o quadro não encontrado para o primeiro; RL08 põe GitHub Models como padrão e o mock só nos testes; RL09 faz o mock declarar "mock"; COP-MSG01 é "Limite atingido." e COP-MSG02 é "Verifique o token e a permissão models:read."

## Mensagens e textos
| Código | Texto | Evidência |
|---|---|---|
| COP-MSG01 | "Limite atingido." | sugestão 4 da spec v1, aceita pelo usuário em 2026-11-28 |
| COP-MSG02 | "Verifique o token e a permissão models:read." | sugestão 5 da spec v1, aceita pelo usuário em 2026-11-28 |

## Telas
- **Janela do Copilot:** sem mudança nesta demanda; o PRD descreve o que ela deve fazer (COP-R01, R02, R05 a R08). [confirmed] (as-is.md "Telas e rotas")

## Mudanças de conhecimento
- `modules/copilot/prd.md`: criado (rascunho, `approved: false`); na v2, R07 e R08 confirmados, RL02 confirmada, RL07 a RL09 e a seção Mensagens novas, 6 lacunas fechadas. [confirmed] (request.md; respostas do usuário em 2026-11-28)
- `modules/copilot/status.md`: tabela Requisitos COP-R01 a COP-R08 `pending`; decisões 0001 a 0005 linkadas; linhas de histórico. [confirmed] (regra knowledge)
- `modules/copilot/index.md`: linha do prd.md passa a linkar o rascunho. [inferred] (o arquivo agora existe)
- `decisions/0001-github-token-in-env.md`: nova, `proposed`. [confirmed] (usuário em 2026-11-28: "deixa no Envy")
- `decisions/0002-limit-reached-no-mock-fallback.md`: nova, `proposed`; texto COP-MSG01 fixado. [confirmed] (usuário em 2026-11-28: "Limite atingido, nada de mock."; "limite atingindo tem que ter")
- `decisions/0003-github-default-mock-tests-only.md`: nova, `proposed`. [confirmed] (usuário em 2026-11-28: "O mock é só no teste")
- `decisions/0004-show-tokens-only-no-cost.md`: nova, `proposed`. [confirmed] (usuário em 2026-11-28: "Só tokens")
- `decisions/0005-real-board-keys.md`: nova, `proposed`. [confirmed] (usuário em 2026-11-28: "Sim, eu aceito as sugestões.")
- `context.md`: nenhuma mudança; a lacuna da linha 38 segue aberta para a demanda question. [confirmed] (request.md)

## Respostas do usuário
- 2026-11-28 · Token no `.env` ou no cofre? / Por onde começar? / O que fazer quando estourar o limite? → "Hoje já tem um no Envy, no gratuito, né? Então deixa no Envy. Pode começar pelo recomendado 1. Não, quando estourar, apresenta uma mensagem dizendo que acabou o limite, tá bom? Limite atingido, nada de mock."
- 2026-11-28 · Perguntas 1 a 6 da spec v1 → "Sim, eu aceito as sugestões. O mock é só no teste, limite atingindo tem que ter. Tem que abrir a janela, realmente verifique o token, a permissão. Só tokens, a última pergunta, a sexta pergunta."

## Perguntas em aberto
- [x] 1. Quadros reais do Kanban; quadro não encontrado vai para o primeiro. Respondida em 2026-11-28 (sugestão aceita).
- [x] 2. Padrão `github`; mock só nos testes. Respondida em 2026-11-28.
- [x] 3. O mock declara "mock". Respondida em 2026-11-28 (sugestão aceita).
- [x] 4. Aviso de limite: "Limite atingido.". Respondida em 2026-11-28.
- [x] 5. Janela abre e mostra "Verifique o token e a permissão models:read.". Respondida em 2026-11-28.
- [x] 6. Só tokens, sem custo. Respondida em 2026-11-28.
