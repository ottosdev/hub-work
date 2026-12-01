---
demand: 0001-copilot-prd
created: 2026-11-28
kind: knowledge
modules: [copilot, kanban, today]
state: done
---

# 0001 · PRD do módulo Copilot

## Como o usuário escreveu
> Integrar o Copilot com provedor real: GitHub Models gratuito (token models:read), usando o GitHubModelsProvider já existente em src/server/copilot/github.ts. Verificar se conta Business/Enterprise melhora.

## Triagem
- **Tipo:** knowledge. O pedido original é uma mudança no copilot, mas o módulo não tem PRD. Esta é a primeira parte da divisão (escrever e aprovar o PRD), e foi escolhida pelo usuário. [confirmed] (status.md "Sem PRD ainda"; resposta do usuário em 2026-11-28)
- **Módulo principal:** copilot. [confirmed] (knowledge/index.md, linha copilot)
- **Também toca:** kanban (criar tarefa) e today (`buildToday`). [confirmed] (modules/copilot/as-is.md "Depende de")
- **Requisitos de PRD envolvidos:** ainda não há PRD.
- **Estado atual do módulo:** in-progress (modules/copilot/status.md).
- **Chunks para ler primeiro:** nenhum chunk existe. Ler modules/copilot/as-is.md e status.md.

## Riscos vistos na triagem
- O provedor GitHub não tem nenhum teste. [inferred] (as-is.md "Testes")
- A contagem de tokens é estimada (~4 caracteres por token) e não vem da API, então o custo pode sair errado. [confirmed] (as-is.md; index.ts:10-11)
- Há 2 dúvidas abertas no as-is: os quadros API/WEB/OPS estão fixos no mock (mock.ts:29), e o mock declara o modelo "gpt-4o-mini" (mock.ts:45). [confirmed] (as-is.md "Dúvidas")
- Lacuna aberta: uma conta Business/Enterprise melhora o Copilot? [gap] (context.md:38). O plano é tratá-la numa demanda question separada, mas o PRD pode registrá-la como pendente.
- Divisão proposta, sem números: (2) change para ligar o GitHubModelsProvider real; (3) question sobre Business/Enterprise.

## Mensagens posteriores
- 2026-11-28 (literal): "Hoje já tem um no Envy, no gratuito, né? Então deixa no Envy. Pode começar pelo recomendado 1. Não, quando estourar, apresenta uma mensagem dizendo que acabou o limite, tá bom? Limite atingido, nada de mock."
  - Nota do orquestrador: "Envy" = `.env`. O usuário respondeu a três perguntas: o token fica no `.env`, não no cofre; o trabalho começa por esta demanda; quando o limite gratuito estourar, o Copilot mostra a mensagem "limite atingido", sem voltar para o mock.
- 2026-11-28 (literal), respostas às perguntas 1-6 do spec v1: "Sim, eu aceito as sugestões. O mock é só no teste, limite atingindo tem que ter. Tem que abrir a janela, realmente verifique o token, a permissão. Só tokens, a última pergunta, a sexta pergunta."
- 2026-11-28 · spec v2 aprovada pelo usuário ("Apeovado"); PRD do copilot e decisões 0001-0005 aprovados juntos.
