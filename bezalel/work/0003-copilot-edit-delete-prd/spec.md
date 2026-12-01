---
demand: 0003-copilot-edit-delete-prd
modules: [copilot, kanban]
updated: 2026-11-28
version: 2
approved: false
approved_on:
chunks: []
---

# 0003 · PRD do Copilot: editar, apagar e ler atividades: spec

## Resumo
O PRD do copilot passa a permitir que o Copilot busque, edite e apague atividades pelo chat, com confirmação antes de apagar e escolha quando o título é ambíguo. Só o PRD, o status e as decisões mudam; o código vem numa demanda feature depois do gate. [confirmed] (request.md; usuário em 2026-11-28)

## No escopo
- Novo COP-R09: buscar atividades por quadro, título ou prazo, além do resumo do dia. [confirmed] (usuário em 2026-11-28, sugestão 2)
- Novo COP-R10: editar título, prazo, prioridade, coluna e tags. [confirmed] (usuário em 2026-11-28, sugestão 3)
- Novo COP-R11: apagar uma atividade, depois de confirmar. [confirmed] (usuário em 2026-11-28, sugestão 1)
- Novas regras COP-RL10 (identificar a atividade), COP-RL11 (confirmação), COP-RL12 (validações da tarefa); COP-RL04 ampliada a editar e apagar. [confirmed] RL10, RL11 (sugestões 4 e 1); [inferred] RL12 e a ampliação da RL04 (kanban/as-is.md; COP-RL04)
- Levar ao PRD as respostas da demanda 0002: COP-MSG03 (falha de rede/timeout de 30 s, COP-RL15) e COP-RL16 (mock só com `NODE_ENV=test`). [confirmed] (work/0002-connect-github-models/request.md, "Aceito todas", 2026-11-28)
- Tirar do "Fora do escopo" a linha "Editar ou apagar atividades pelo Copilot", que era [inferred]. [confirmed] (request.md "Triagem")

## Fora do escopo
- Código da busca, edição e exclusão: vira uma demanda feature depois do PRD aprovado. [confirmed] (handoffs/01-orchestrator.md)
- Tutorial do token (sugestão 5): fica na demanda 0002. [confirmed] (request.md "Riscos vistos na triagem")
- Editar quadro, descrição ou checklist pelo Copilot: não estão nos campos aceitos. [inferred] (sugestão 3)
- PRD do kanban: o módulo não tem PRD; nada muda nele. [confirmed] (modules/kanban/ sem prd.md)

## Regras de negócio
| Regra | O que significa para esta demanda | Chunk |
|---|---|---|
| COP-RL04 | Ampliada: o Copilot só cria, edita ou apaga quando o usuário pede. [inferred] | nenhum (PRD copilot) |
| COP-RL10 | Atividade indicada pela chave (ex.: API-12) ou pelo título; título ambíguo → lista as opções e pergunta. [confirmed] (sugestão 4) | nenhum |
| COP-RL11 | Apagar só depois da confirmação com COP-MSG04; só "sim" apaga, qualquer outra resposta cancela. [confirmed] (sugestão 1; usuário em 2026-11-28: "Aceito todas") | nenhum |
| COP-RL12 | Edição segue as validações da tarefa: título 1-200, prioridade 1-3, prazo `AAAA-MM-DD`, ≤ 12 tags de ≤ 30; coluna do mesmo quadro. [inferred] (kanban/as-is.md "Regras encontradas no código") | nenhum |
| COP-RL13 | Nada corresponde à chave ou ao título → COP-MSG05, nada muda. [confirmed] (usuário em 2026-11-28: "Aceito todas", sugestão 2 da v1) | nenhum |
| COP-RL14 | Busca traz só abertas, salvo pedido das concluídas. [confirmed] (usuário em 2026-11-28: "Aceito todas", sugestão 3 da v1) | nenhum |
| COP-RL15 | Falha de rede ou sem resposta em 30 s → COP-MSG03. [confirmed] (demanda 0002, usuário em 2026-11-28: "Aceito todas"; work/0002-connect-github-models/request.md; 30 s de 0002 spec.md AC-16) | nenhum |
| COP-RL16 | Mock só com `NODE_ENV=test`; fora disso, GitHub Models, mesmo com `COPILOT_PROVIDER=mock`. [confirmed] (demanda 0002, usuário em 2026-11-28: "Aceito todas"; work/0002-connect-github-models/request.md; decisão 0008) | nenhum |

## Critérios de aceite
- **AC-01** Requisitos novos presentes [confirmed] (usuário em 2026-11-28)
  - Dado o prd.md do copilot
  - Quando se lê a tabela Requisitos
  - Então há COP-R09, COP-R10 e COP-R11, nessa ordem, depois de COP-R08, cada um com tag [confirmed] citando o usuário em 2026-11-28 e a decisão 0006 ou 0007.
- **AC-02** Campos editáveis exatos [confirmed] (sugestão 3)
  - Dado COP-R10
  - Então lista exatamente título, prazo, prioridade, coluna e tags; quadro, descrição e checklist estão em "Fora do escopo".
- **AC-03** Confirmação e escolha [confirmed] (sugestões 1 e 4)
  - Dado o prd.md
  - Então COP-RL11 diz que nada é apagado sem confirmação, e COP-RL10 aceita a chave (ex.: API-12) ou o título e manda listar as opções quando o título serve para mais de uma atividade.
- **AC-04** Linha antiga removida [confirmed] (request.md)
  - Então "Editar ou apagar atividades pelo Copilot." não aparece mais em "Fora do escopo", e o Objetivo cita buscar, editar e apagar.
- **AC-05** Status alinhado [confirmed] (regra de demanda knowledge)
  - Dado o status.md do copilot
  - Então a tabela Requisitos tem COP-R01 a COP-R11 na mesma ordem do PRD, R09-R11 `pending`, `state: in-progress`, uma linha de Histórico da 0003 e links para as decisões 0006 e 0007.
- **AC-06** Evidência e chunks [confirmed] (bezalel-core)
  - Então toda linha nova ou mudada do PRD tem tag de evidência, e `chunks: []` bate com o corpo (nenhum chunk citado).
- **AC-07** Tabelas íntegras [inferred] (formato markdown)
  - Então toda linha das tabelas Requisitos e Regras de negócio tem 3 colunas e nenhum `|` sobra.
- **AC-08** Lacunas reais [confirmed] (regra do analista)
  - Então cada item novo em "Lacunas abertas" não tem resposta no request.md, nas respostas do usuário nem nos as-is.md.
- **AC-09** PRD não aprovado antes do gate [confirmed] (bezalel-core, princípio 2)
  - Então o prd.md tem `approved: false` e `approved_on` vazio, e as decisões 0006, 0007 e 0008 têm `status: proposed`.
- **AC-10** Mensagens e regras das respostas [confirmed] (usuário em 2026-11-28: "Aceito todas")
  - Dado o prd.md
  - Então a tabela Mensagens tem COP-MSG04 e COP-MSG05 com os textos exatos abaixo; COP-RL11 diz que só "sim" apaga e outra resposta cancela; COP-RL13 e COP-RL14 existem; "Lacunas abertas" não tem mais as 3 perguntas da 0003.
- **AC-11** Mudança do context.md listada [confirmed] (usuário em 2026-11-28: "Aceito todas", sugestão 4 da v1)
  - Então "Mudanças no conhecimento" traz o texto antigo e o novo da linha 14 do context.md, e o context.md não foi editado pelo analista.
- **AC-12** Respostas da demanda 0002 no PRD [confirmed] (work/0002-connect-github-models/request.md, "Aceito todas", 2026-11-28)
  - Dado o prd.md
  - Então COP-MSG03 tem o texto "Não foi possível falar com o GitHub Models. Tente de novo." (o mesmo código usado na spec da 0002), COP-RL15 liga essa mensagem à falha de rede e ao timeout de 30 s, COP-RL16 aceita o mock só com `NODE_ENV=test`, e a decisão 0008 está `proposed` e tem link no status.md.

## Mensagens e textos
| Código | Texto | Chunk |
|---|---|---|
| COP-MSG03 | "Não foi possível falar com o GitHub Models. Tente de novo." | nenhum; [confirmed] (demanda 0002, usuário em 2026-11-28: "Aceito todas"; work/0002-connect-github-models/request.md) |
| COP-MSG04 | "Apagar API-12 «título»? Responda sim para confirmar." (API-12 e «título» são os da atividade) | nenhum; [confirmed] (usuário em 2026-11-28: "Aceito todas", sugestão 1 da v1) |
| COP-MSG05 | "Não encontrei essa atividade." | nenhum; [confirmed] (usuário em 2026-11-28: "Aceito todas", sugestão 2 da v1) |

## Telas
- **Janela do Copilot:** sem tela nova; buscas, confirmações e escolhas aparecem como respostas em texto no chat. [inferred] (COP-R02 já responde em texto)

## Mudanças no conhecimento
- `modules/copilot/prd.md`: Objetivo ampliado; COP-R09 a R11; COP-MSG03 a MSG05; COP-RL04 ampliada; COP-RL10 a RL16 (MSG03, RL15 e RL16 vêm das respostas da demanda 0002, work/0002-connect-github-models/request.md); dependência do kanban para buscar/editar/apagar; "Fora do escopo" troca a linha antiga pela de quadro/descrição/checklist; nenhuma lacuna nova; `approved: false`. [confirmed] (usuário em 2026-11-28)
- `modules/copilot/status.md`: linhas COP-R09 a R11 `pending`, links das decisões 0006 a 0008, 2 linhas de Histórico; estado mantido. [confirmed] (regra de demanda knowledge)
- `decisions/0006-copilot-search-edit-tasks.md`: nova, proposed. [confirmed] (usuário em 2026-11-28)
- `decisions/0007-copilot-delete-confirm-pick-task.md`: nova, proposed. [confirmed] (usuário em 2026-11-28)
- `decisions/0008-mock-only-with-node-env-test.md`: nova, proposed; detalha a 0003 (accepted) sem mudá-la. [confirmed] (work/0002-connect-github-models/request.md, "Aceito todas", 2026-11-28)
- `context.md`, seção Objetivo, linha 14 (aplicar no gate; o analista não edita): trocar "ter um Copilot que cria atividades e lê o resumo do dia." por "ter um Copilot que cria, busca, edita e apaga atividades e lê o resumo do dia." Mantém a tag e as citações atuais e acrescenta "; usuário em 2026-11-28, demanda 0003; decisões 0006 e 0007". Não é uma lacuna aberta do context.md. [confirmed] (usuário em 2026-11-28: "Aceito todas", sugestão 4 da v1)

## Respostas do usuário
- 2026-11-28 · sugestões 1-5 da triagem → "Eu aceito as sugestões. O que você quer que eu" (aceita: apagar pede confirmação; ler = buscar por quadro, título ou prazo; editar título, prazo, prioridade, coluna e tags; ambíguo → lista opções ou chave; tutorial no README e .env.example)
- 2026-11-28 · perguntas 1-4 da spec v1 → "Aceito todas" (aceita as 4 sugestões: texto da confirmação e outra resposta cancela; "Não encontrei essa atividade." e nada muda; busca só abertas, salvo pedido; atualizar o Objetivo do context.md no gate)
- 2026-11-28 · demanda 0002, perguntas 1-2 da spec v1 (mock fora dos testes; texto de falha de rede/timeout) → "Aceito todas" (work/0002-connect-github-models/request.md; aplicado aqui como COP-MSG03, COP-RL15, COP-RL16)

## Perguntas em aberto
- [x] 1. Texto da confirmação e que resposta confirma: respondida em 2026-11-28 (COP-MSG04, COP-RL11).
- [x] 2. Resposta quando nada corresponde: respondida em 2026-11-28 (COP-MSG05, COP-RL13).
- [x] 3. Busca inclui concluídas: respondida em 2026-11-28 (COP-RL14).
- [x] 4. Atualizar o Objetivo do context.md: respondida em 2026-11-28 ("Mudanças no conhecimento").
