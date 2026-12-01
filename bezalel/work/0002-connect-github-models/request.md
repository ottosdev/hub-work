---
demand: 0002-connect-github-models
created: 2026-11-28
kind: change
modules: [copilot]
state: spec
---

# 0002 · Ligar o Copilot ao GitHub Models, com tutorial

## Como o usuário escreveu
> Integrar o Copilot com provedor real: GitHub Models gratuito (token models:read), usando o GitHubModelsProvider já existente em src/server/copilot/github.ts. Verificar se conta Business/Enterprise melhora.

## Triagem
- **Tipo:** change. O provedor padrão passa do mock para o GitHub Models real (COP-RL08), e hoje o padrão é `mock`. [confirmed] (as-is.md "Regras encontradas no código"; prd.md COP-RL08)
- **Módulo principal:** copilot. [confirmed] (knowledge/index.md; modules/copilot/prd.md, approved: true)
- **Também toca:** kanban e today, só pelas dependências que já existem. [confirmed] (prd.md "Depende de outros módulos")
- **Requisitos de PRD envolvidos:** COP-R03, COP-R04, COP-R05, COP-R07, COP-R08, COP-MSG01, COP-MSG02, COP-RL05, COP-RL06, COP-RL08, COP-RL09.
- **Estado atual do módulo:** in-progress (modules/copilot/status.md).
- **Chunks para ler primeiro:** não há chunks. Ler prd.md e as-is.md do copilot, e a spec e as decisões da demanda 0001.

## Riscos vistos na triagem
- O provedor GitHub não tem nenhum teste. [inferred] (as-is.md "Testes")
- O tutorial é uma entrega nova, que não está no PRD. Onde ele fica (README, `.env.example`) é decisão do plano. O texto não pode trazer nenhum token real. [inferred] (pedido de 2026-11-28)
- A parte "Business/Enterprise" do pedido original fica fora desta demanda: é uma demanda question à parte, ainda não aberta. [confirmed] (prd.md "Fora do escopo"; context.md:38)
- Editar, apagar e ler atividades ficam fora: estão na demanda 0003 (knowledge). [confirmed] (prd.md "Fora do escopo")

## Mensagens posteriores
- 2026-11-28 (literal): "O copilot ele pode editar e apagar atividades, pode ler. Quem liga, deixa um tutorial de como eu ligar, que eu faço isso. Colocar a mensagem lá no código no Env e no site do GitHub e pegar o token."
  - Nota do orquestrador: nesta demanda vale a segunda parte. Ela deve entregar um tutorial passo a passo: criar no site do GitHub o token com `models:read`, colocá-lo no `.env` e ligar o provedor. O próprio usuário cria o token e preenche o `.env`. A primeira parte (editar, apagar, ler) foi para a demanda 0003.
- 2026-11-28 (literal): "Eu aceito as sugestões. O que você quer que eu" — aceita as 5 sugestões: (1) apagar pede confirmação; (2) ler = buscar por quadro, título ou prazo, além do resumo; (3) editar título, prazo, prioridade, coluna e tags; (4) ambíguo → Copilot lista opções e pergunta, ou usuário indica a chave (ex.: API-12); (5) tutorial no README e comentário curto no .env.example.
- 2026-11-28 (literal): "Aceito todas" — aceita as sugestões das perguntas 1-3 da spec v1: (1) mock só com NODE_ENV=test, fora disso GitHub; (2) falha de rede/timeout: "Não foi possível falar com o GitHub Models. Tente de novo."; (3) tutorial com token fine-grained (Models: Read-only) e COPILOT_MODEL opcional.
