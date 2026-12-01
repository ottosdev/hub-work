---
demand: 0003-copilot-edit-delete-prd
created: 2026-11-28
kind: knowledge
modules: [copilot, kanban]
state: spec
---

# 0003 · PRD do Copilot: editar, apagar e ler atividades

## Como o usuário escreveu
> O copilot ele pode editar e apagar atividades, pode ler. Quem liga, deixa um tutorial de como eu ligar, que eu faço isso. Colocar a mensagem lá no código no Env e no site do GitHub e pegar o token.

## Triagem
- **Tipo:** knowledge. O pedido contradiz o PRD aprovado, que põe "Editar ou apagar atividades pelo Copilot" fora do escopo. Antes de qualquer código, o PRD precisa mudar e ser aprovado de novo. [confirmed] (modules/copilot/prd.md "Fora do escopo"; aquela linha era [inferred])
- **Módulo principal:** copilot. [confirmed] (knowledge/index.md)
- **Também toca:** kanban, porque editar e apagar atividades mexe nas tarefas do quadro. [confirmed] (prd.md "Depende de outros módulos")
- **Requisitos de PRD envolvidos:** COP-R01, COP-R02, COP-RL04, e a linha "Fora do escopo: Editar ou apagar atividades pelo Copilot".
- **Estado atual do módulo:** in-progress (modules/copilot/status.md).
- **Chunks para ler primeiro:** não há chunks. Ler prd.md e status.md do copilot e o as-is.md do kanban.

## Riscos vistos na triagem
- Apagar pelo chat é irreversível. Falta regra de confirmação. [gap]
- Não está claro o que "pode ler" acrescenta ao COP-R02: listar ou buscar atividades? [gap]
- Falta definir quais campos o Copilot pode editar e como ele identifica a atividade (título ambíguo). [gap]
- A implementação será uma demanda feature à parte, depois do PRD aprovado.
- A segunda parte da mensagem (o tutorial) ficou na demanda 0002.

## Mensagens posteriores
- None.
- 2026-11-28 (literal): "Eu aceito as sugestões. O que você quer que eu" — aceita as 5 sugestões: (1) apagar pede confirmação; (2) ler = buscar por quadro, título ou prazo, além do resumo; (3) editar título, prazo, prioridade, coluna e tags; (4) ambíguo → Copilot lista opções e pergunta, ou usuário indica a chave (ex.: API-12); (5) tutorial no README e comentário curto no .env.example.
- 2026-11-28 (literal): "Aceito todas" — aceita as sugestões das perguntas 1-4 da spec v1: (1) confirmação "Apagar API-12 «título»? Responda sim para confirmar."; outra resposta cancela; (2) nada casa: "Não encontrei essa atividade." e nada muda; (3) busca só abertas, salvo pedido; (4) atualizar o Objetivo do context.md no gate.
