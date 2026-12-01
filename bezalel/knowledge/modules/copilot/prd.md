---
module: copilot
name: Copilot
updated: 2026-11-28
approved: false
approved_on:
chunks: []
---

# Copilot: PRD

## Objetivo
- Ter um Copilot que cria, busca, edita e apaga atividades e lê o resumo do dia, numa janela de chat do hub pessoal. [confirmed] (context.md:14; usuário em 2026-11-28, demanda 0003: "O copilot ele pode editar e apagar atividades, pode ler."; decisão 0006)
- Usar um provedor real e gratuito: GitHub Models, com token de permissão `models:read`. [confirmed] (context.md:27; request.md, pedido do usuário)

## Quem usa
- O Otto, usuário único, rodando local: pede atividades e o resumo do dia em linguagem natural. [confirmed] (context.md:18; context.md:14)

## Requisitos

| Id | Requisito | Evidência |
|---|---|---|
| COP-R01 | O usuário pode criar uma atividade em linguagem natural, com título e, quando disser, prazo, quadro e prioridade. | [confirmed] (context.md:14; as-is.md "Regras encontradas no código") |
| COP-R02 | O usuário pode pedir o resumo do dia (atrasadas, hoje, próximos 7 dias, tokens vencendo) e recebê-lo em texto. | [confirmed] (context.md:14; as-is.md "Regras encontradas no código") |
| COP-R03 | O Copilot responde usando o provedor real GitHub Models no plano gratuito. | [confirmed] (context.md:27; request.md; usuário em 2026-11-28) |
| COP-R04 | O token do GitHub Models (`GITHUB_TOKEN`, permissão `models:read`) fica no arquivo `.env`, não no cofre. | [confirmed] (usuário em 2026-11-28: "deixa no Envy"; decisão 0001) |
| COP-R05 | Quando o limite do plano gratuito estoura, o Copilot mostra a mensagem COP-MSG01 e não responde pelo mock. | [confirmed] (usuário em 2026-11-28: "Limite atingido, nada de mock." e "limite atingindo tem que ter"; decisão 0002) |
| COP-R06 | O usuário vê o histórico das mensagens trocadas com o Copilot. | [inferred] (as-is.md "Ações e endpoints": `GET /api/copilot` devolve as mensagens) |
| COP-R07 | O usuário vê os tokens de entrada e saída gastos e o modelo em uso, e pode zerar o contador. Não é mostrado custo. | [confirmed] tokens e sem custo (usuário em 2026-11-28: "Só tokens"; decisão 0004); [inferred] modelo e zerar (as-is.md "Ações e endpoints") |
| COP-R08 | Quando o token falta ou é recusado, a janela do Copilot abre mesmo assim e mostra a mensagem COP-MSG02. | [confirmed] (usuário em 2026-11-28: "Tem que abrir a janela, realmente verifique o token, a permissão.") |
| COP-R09 | O usuário pode buscar atividades em linguagem natural por quadro, título ou prazo, além do resumo do dia, e recebê-las em texto. | [confirmed] (usuário em 2026-11-28, demanda 0003, sugestão 2 aceita; decisão 0006) |
| COP-R10 | O usuário pode editar uma atividade em linguagem natural: título, prazo, prioridade, coluna e tags. | [confirmed] (usuário em 2026-11-28, demanda 0003, sugestão 3 aceita; decisão 0006) |
| COP-R11 | O usuário pode apagar uma atividade em linguagem natural, depois de confirmar (COP-RL11). | [confirmed] (usuário em 2026-11-28, demanda 0003, sugestão 1 aceita; decisão 0007) |

## Mensagens

| Código | Texto | Evidência |
|---|---|---|
| COP-MSG01 | "Limite atingido." | [confirmed] (sugestão 4 da spec v1, aceita pelo usuário em 2026-11-28) |
| COP-MSG02 | "Verifique o token e a permissão models:read." | [confirmed] (sugestão 5 da spec v1, aceita pelo usuário em 2026-11-28) |
| COP-MSG03 | "Não foi possível falar com o GitHub Models. Tente de novo." | [confirmed] (demanda 0002, sugestão 2 da spec v1, aceita pelo usuário em 2026-11-28: "Aceito todas"; work/0002-connect-github-models/request.md) |
| COP-MSG04 | "Apagar API-12 «título»? Responda sim para confirmar." (API-12 e «título» são os da atividade) | [confirmed] (demanda 0003, sugestão 1 da spec v1, aceita pelo usuário em 2026-11-28: "Aceito todas") |
| COP-MSG05 | "Não encontrei essa atividade." | [confirmed] (demanda 0003, sugestão 2 da spec v1, aceita pelo usuário em 2026-11-28: "Aceito todas") |

## Regras de negócio

| Regra | Em resumo | Evidência |
|---|---|---|
| COP-RL01 | Mensagem do usuário com 1 a 2000 caracteres, sem contar espaços nas pontas. | [confirmed] (usuário aprovou no gate da spec v2, 2026-11-28; as-is.md "Ações e endpoints") |
| COP-RL02 | Quadro não informado ou não encontrado: a atividade vai para o primeiro quadro. | [confirmed] (sugestão 1 da spec v1, aceita pelo usuário em 2026-11-28; decisão 0005) |
| COP-RL03 | Prioridade: 1 baixa, 2 média, 3 alta; sem prioridade dita, fica 2. | [confirmed] (usuário aprovou no gate da spec v2, 2026-11-28; as-is.md; comportamento atual do código) |
| COP-RL04 | O Copilot não inventa tarefas: só cria, edita ou apaga quando o usuário pede. | [confirmed] só cria quando pedido (usuário aprovou no gate da spec v2, 2026-11-28; as-is.md "Resumo"; instrução atual do provedor GitHub); [inferred] editar e apagar (estende a regra a COP-R10 e COP-R11) |
| COP-RL05 | Limite atingido não cai para o mock: o usuário vê o aviso e a mensagem não é respondida. | [confirmed] (usuário em 2026-11-28; decisão 0002) |
| COP-RL06 | Tokens: com o provedor real, contar o uso informado pela API; a estimativa (~4 caracteres por token) vale só quando a API não informa. | [confirmed] (usuário aprovou no gate da spec v2, 2026-11-28; as-is.md "Regras encontradas no código"; código atual já lê o uso da resposta) |
| COP-RL07 | O Copilot reconhece os quadros pelas chaves dos quadros reais do Kanban, não por uma lista fixa (API/WEB/OPS). | [confirmed] (sugestão 1 da spec v1, aceita pelo usuário em 2026-11-28; decisão 0005) |
| COP-RL08 | O provedor padrão é o GitHub Models; o mock serve só para os testes. | [confirmed] (usuário em 2026-11-28: "O mock é só no teste"; decisão 0003) |
| COP-RL09 | O mock declara o modelo "mock", não "gpt-4o-mini". | [confirmed] (sugestão 3 da spec v1, aceita pelo usuário em 2026-11-28; decisão 0003) |
| COP-RL10 | Para editar ou apagar, o usuário indica a atividade pela chave (ex.: API-12) ou pelo título. Se o título servir para mais de uma atividade, o Copilot lista as opções e pergunta qual; não edita nem apaga antes de saber qual. | [confirmed] (usuário em 2026-11-28, demanda 0003, sugestão 4 aceita; decisão 0007) |
| COP-RL11 | Antes de apagar, o Copilot pede confirmação com a mensagem COP-MSG04; só a resposta "sim" apaga, qualquer outra resposta cancela e nada é apagado. | [confirmed] (usuário em 2026-11-28, demanda 0003, sugestão 1 aceita e "Aceito todas"; decisão 0007) |
| COP-RL12 | A edição pelo Copilot segue as validações da tarefa do Kanban: título 1-200, prioridade 1-3, prazo `AAAA-MM-DD`, até 12 tags de até 30 caracteres; a coluna é do mesmo quadro da atividade. | [inferred] (kanban/as-is.md "Regras encontradas no código": src/app/api/tasks/route.ts:8-17 e "Coluna inválida para este quadro") |
| COP-RL13 | Quando nenhuma atividade corresponde à chave ou ao título, o Copilot mostra COP-MSG05 e nada muda. | [confirmed] (usuário em 2026-11-28, demanda 0003: "Aceito todas", sugestão 2 da spec v1; decisão 0007) |
| COP-RL14 | A busca (COP-R09) traz só atividades abertas, salvo quando o usuário pede as concluídas. | [confirmed] (usuário em 2026-11-28, demanda 0003: "Aceito todas", sugestão 3 da spec v1; decisão 0006) |
| COP-RL15 | Falha de rede ou GitHub Models sem resposta em 30 s: o Copilot mostra COP-MSG03. | [confirmed] (usuário em 2026-11-28, demanda 0002: "Aceito todas", sugestão 2 da spec v1; work/0002-connect-github-models/request.md; 30 s de work/0002-connect-github-models/spec.md AC-16) |
| COP-RL16 | O provedor mock só é aceito com `NODE_ENV=test`; fora disso, mesmo com `COPILOT_PROVIDER=mock`, o Copilot usa o GitHub Models. | [confirmed] (usuário em 2026-11-28, demanda 0002: "Aceito todas", sugestão 1 da spec v1; work/0002-connect-github-models/request.md; decisão 0008) |

## Depende de outros módulos
- kanban: criar a atividade num quadro. [confirmed] (as-is.md "Depende de")
- kanban: buscar, editar e apagar atividades. [inferred] (kanban/as-is.md "Ações e endpoints": `GET/PATCH/DELETE /api/tasks/[id]`)
- today: montar o resumo do dia. [confirmed] (as-is.md "Depende de")

## Fora do escopo
- Guardar o `GITHUB_TOKEN` no cofre. [confirmed] (usuário em 2026-11-28; decisão 0001)
- Responder pelo mock quando o limite estoura. [confirmed] (usuário em 2026-11-28)
- Plano pago (GitHub Business/Enterprise): fica pendente da demanda question sobre o tema. [confirmed] (context.md:38; request.md "Riscos")
- Editar pelo Copilot o quadro, a descrição ou o checklist de uma atividade: não estão nos campos aceitos. [inferred] (usuário em 2026-11-28, demanda 0003, sugestão 3: título, prazo, prioridade, coluna e tags)
- Mostrar custo em dinheiro. [confirmed] (usuário em 2026-11-28: "Só tokens"; decisão 0004)
- Usar o mock fora dos testes. [confirmed] (usuário em 2026-11-28: "O mock é só no teste"; decisão 0003)

## Lacunas abertas
- [ ] Uma conta GitHub Business/Enterprise melhora o Copilot? (context.md:38; demanda question)
