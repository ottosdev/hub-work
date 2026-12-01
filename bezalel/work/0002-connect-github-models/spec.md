---
demand: 0002-connect-github-models
modules: [copilot]
updated: 2026-11-28
version: 2
approved: false
approved_on:
chunks: []
---

# 0002 · Ligar o Copilot ao GitHub Models, com tutorial: spec

## Resumo
O Copilot passa a responder pelo GitHub Models gratuito por padrão, usando o `GitHubModelsProvider` que já existe, com os avisos de token e de limite do PRD. O usuário recebe um tutorial passo a passo no README para criar o token `models:read` no site do GitHub e colocá-lo no `.env`; o `.env.example` ganha um comentário curto apontando para ele. [confirmed] (request.md; mensagens de 2026-11-28)

## No escopo
- Provedor padrão = GitHub Models; mock só nos testes, declarando o modelo "mock". [confirmed] (COP-RL08, COP-RL09; decisão 0003)
- Criar atividade e ler o resumo do dia pelo provedor real. [confirmed] (COP-R03; COP-R01, COP-R02)
- Token `GITHUB_TOKEN` no `.env`, nunca no cofre. [confirmed] (COP-R04; decisão 0001)
- Aviso COP-MSG02 quando o token falta ou é recusado, com a janela abrindo mesmo assim. [confirmed] (COP-R08)
- Aviso COP-MSG01 quando o limite gratuito estoura, sem mock. [confirmed] (COP-R05, COP-RL05; decisão 0002)
- Contagem de tokens pelo uso informado pela API; estimativa só quando a API não informa. Tokens e modelo visíveis, sem custo, com Zerar. [confirmed] (COP-RL06, COP-R07; decisão 0004)
- Tutorial no README e comentário curto no `.env.example`. [confirmed] (usuário em 2026-11-28, sugestão 5 aceita)
- A seção Copilot do README deixa de dizer que o padrão é o mock e de citar custo em US$. [inferred] (README.md:81 contradiz COP-RL08 e COP-R07)

## Fora do escopo
- Editar, apagar e buscar atividades pelo Copilot: demanda 0003 (knowledge). [confirmed] (request.md "Triagem"; prd.md "Fora do escopo")
- Plano pago GitHub Business/Enterprise: demanda question própria, ainda não aberta. [confirmed] (prd.md "Fora do escopo"; context.md:38)
- Guardar o token no cofre. [confirmed] (decisão 0001)
- Mostrar custo em dinheiro. [confirmed] (decisão 0004)
- Criar o token ou preencher o `.env` do usuário: ele mesmo faz. [confirmed] (request.md, mensagem de 2026-11-28)
- Mudar o reconhecimento de quadros (COP-RL07) ou o quadro padrão (COP-RL02): só são usados aqui, sem mudança. [inferred] (triagem não lista COP-RL02/RL07)

## Regras de negócio
| Regra | O que significa nesta demanda | Chunk |
|---|---|---|
| COP-RL01 | Mensagem vazia ou com mais de 2000 caracteres não chega ao GitHub Models. | prd.md (sem chunk) |
| COP-RL04 | O provedor real só cria atividade quando o usuário pede. | prd.md (sem chunk) |
| COP-RL05 | Limite estourado: aviso, sem resposta e sem mock. | prd.md; decisão 0002 |
| COP-RL06 | Tokens = uso da API; estimativa (~4 caracteres/token + 64 do prompt) só sem uso informado. | prd.md; as-is.md "Regras encontradas no código" |
| COP-RL08 | Sem `COPILOT_PROVIDER`, o provedor é o GitHub Models. | prd.md; decisão 0003 |
| COP-RL09 | O mock declara o modelo "mock". | prd.md; decisão 0003 |

## Critérios de aceite
- **AC-01** Provedor padrão é o GitHub [confirmed] (COP-RL08, decisão 0003)
  - Dado um `.env` com `GITHUB_TOKEN` válido (permissão `models:read`) e sem a linha `COPILOT_PROVIDER`
  - Quando o usuário abre o Copilot
  - Então o modelo exibido é `openai/gpt-4o-mini` (ou o de `COPILOT_MODEL`, se preenchido), nunca "mock".
- **AC-02** Criar atividade pelo provedor real [confirmed] (COP-R03, COP-R01)
  - Dado o token válido e um quadro com chave `API` no Kanban
  - Quando o usuário envia "crie a tarefa revisar PR amanhã no quadro API"
  - Então uma atividade "revisar PR" aparece no quadro API com prazo de amanhã e prioridade 2, e o Copilot confirma no chat.
- **AC-03** Resumo do dia pelo provedor real [confirmed] (COP-R03, COP-R02)
  - Dado o token válido
  - Quando o usuário envia "qual o resumo do dia?"
  - Então o Copilot responde em texto com atrasadas, hoje, próximos 7 dias e tokens vencendo, nos mesmos números de `/api/today`.
- **AC-04** Não inventa tarefa [confirmed] (COP-RL04)
  - Dado o token válido e o Kanban com N atividades
  - Quando o usuário envia "oi, tudo bem?"
  - Então o Kanban continua com N atividades.
- **AC-05** Token ausente [confirmed] (COP-R08, decisão 0003)
  - Dado `GITHUB_TOKEN=` vazio e sem `COPILOT_PROVIDER`
  - Quando o usuário abre o Copilot (`Ctrl/⌘+Shift+K`) e envia "resumo"
  - Então a janela abre sem erro, mostra "Verifique o token e a permissão models:read.", nenhuma resposta vem do mock e nada é criado.
- **AC-06** Token recusado [confirmed] (COP-R08)
  - Dado `GITHUB_TOKEN=abc123` (inválido) ou um token sem `models:read`, e o GitHub responde 401 ou 403
  - Quando o usuário envia "resumo"
  - Então o Copilot mostra "Verifique o token e a permissão models:read." e nada é criado.
- **AC-07** Limite atingido [confirmed] (COP-R05, COP-RL05, decisão 0002)
  - Dado o token válido e o GitHub responde 429 (limite do plano gratuito)
  - Quando o usuário envia "crie a tarefa X"
  - Então o Copilot mostra "Limite atingido.", nenhuma atividade "X" é criada e nenhuma resposta vem do mock.
- **AC-08** Tokens pelo uso da API [confirmed] (COP-RL06)
  - Dado o contador em 0/0 e a API informa `prompt_tokens=120`, `completion_tokens=30`
  - Quando a resposta chega
  - Então o contador mostra 120 de entrada e 30 de saída.
- **AC-09** Estimativa só sem uso informado [confirmed] (COP-RL06; as-is.md index.ts:10-11)
  - Dado o contador em 0/0 e uma resposta da API sem o campo `usage`
  - Quando o usuário envia uma mensagem de 400 caracteres
  - Então a entrada conta 164 tokens (400/4 + 64) e a saída, o tamanho da resposta / 4.
- **AC-10** Sem custo, com modelo e Zerar [confirmed] (COP-R07, decisão 0004)
  - Dado o contador em 120/30
  - Quando o usuário olha a janela e clica em Zerar
  - Então a janela mostra tokens de entrada, de saída e o modelo, sem nenhum valor em US$; após Zerar, mostra 0 e 0.
- **AC-11** Validação antes da API [confirmed] (COP-RL01)
  - Dado o token válido e o contador em 0/0
  - Quando o usuário envia "   " (só espaços) ou um texto de 2001 caracteres
  - Então a mensagem é recusada, o GitHub não é chamado e o contador continua 0/0. Com 2000 caracteres, ela é aceita.
- **AC-12** Mock só nos testes [confirmed] (COP-RL08, COP-RL09)
  - Dado a suíte de testes rodando sem `GITHUB_TOKEN` e sem rede
  - Quando os testes do Copilot rodam
  - Então passam usando o mock, que declara o modelo "mock".
- **AC-13** Tutorial no README [confirmed] (usuário em 2026-11-28, sugestão 5)
  - Dado o README
  - Quando o usuário lê a seção do Copilot
  - Então encontra, em passos numerados [confirmed] (usuário em 2026-11-28, pergunta 3: "Aceito todas"): (1) no site do GitHub, Settings → Developer settings → Fine-grained tokens, criar um token com a permissão Models: Read-only (`models:read`); (2) copiar o token; (3) colar em `GITHUB_TOKEN=` no `.env`; (4) reiniciar o servidor; (5) abrir o Copilot e ver o modelo `openai/gpt-4o-mini`; a variável opcional `COPILOT_MODEL` (padrão `openai/gpt-4o-mini`); e o que fazer ao ver COP-MSG02, COP-MSG01 ou COP-MSG03.
- **AC-14** `.env.example` sem segredo [confirmed] (usuário em 2026-11-28, sugestão 5; COP-R04)
  - Dado o `.env.example`
  - Quando o usuário o abre
  - Então há `GITHUB_TOKEN=` vazio, o comentário "# Copilot: GitHub Models. Como criar o GITHUB_TOKEN: README, seção Copilot." [confirmed] (usuário em 2026-11-28, pergunta 3), e o texto "mock (padrão)" não aparece mais.
- **AC-15** Nenhum token real nos arquivos [inferred] (request.md "Riscos")
  - Dado o README e o `.env.example`
  - Quando se busca `ghp_` ou `github_pat_` seguido de caracteres
  - Então não há nenhuma ocorrência.
- **AC-16** Falha de rede ou timeout (30 s) [confirmed] (usuário em 2026-11-28, pergunta 2: "Aceito todas")
  - Dado o token válido e o GitHub sem responder em 30 s (ou sem rede)
  - Quando o usuário envia "resumo"
  - Então o Copilot mostra "Não foi possível falar com o GitHub Models. Tente de novo.", nada é criado e o mock não responde.
- **AC-17** Mock fora dos testes é ignorado [confirmed] (usuário em 2026-11-28, pergunta 1: "Aceito todas"; COP-RL08)
  - Dado um `.env` com `COPILOT_PROVIDER=mock`, `NODE_ENV` diferente de `test` e `GITHUB_TOKEN` válido
  - Quando o usuário abre o Copilot
  - Então o modelo exibido é `openai/gpt-4o-mini`, não "mock". Com `NODE_ENV=test`, o mock é usado e declara "mock".

## Mensagens e textos
| Código | Texto | Chunk |
|---|---|---|
| COP-MSG01 | "Limite atingido." | prd.md (sem chunk) |
| COP-MSG02 | "Verifique o token e a permissão models:read." | prd.md (sem chunk) |
| COP-MSG03 | "Não foi possível falar com o GitHub Models. Tente de novo." | resposta do usuário em 2026-11-28 (sem chunk; ainda não está no PRD) |

## Telas
- **Janela do Copilot:** abre sempre, com ou sem token; mostra o histórico, os tokens de entrada e saída, o modelo em uso e o botão Zerar; sem custo. Mostra COP-MSG02 ou COP-MSG01 no chat quando for o caso. [confirmed] (COP-R06, COP-R07, COP-R08, COP-R05)
- **README, seção do Copilot:** tutorial em passos numerados (AC-13). [confirmed] (usuário em 2026-11-28)
- **`.env.example`:** `GITHUB_TOKEN=` vazio e comentário curto para o tutorial (AC-14). [confirmed] (usuário em 2026-11-28)

## Mudanças no conhecimento
- Nenhuma. Ao fechar, o `status.md` do copilot registra o provedor real ligado (feito na entrega). A mensagem COP-MSG03 e a regra "mock só com `NODE_ENV=test`" não estão no PRD: entram no conhecimento por uma demanda knowledge futura (a 0003 está editando o prd.md agora).

## Respostas do usuário
- 2026-11-28 · Onde fica o tutorial e o comentário no Env? → "Eu aceito as sugestões. O que você quer que eu" (aceita a sugestão 5: tutorial no README e comentário curto no .env.example).
- 2026-11-28 · Pedido do tutorial → "Quem liga, deixa um tutorial de como eu ligar, que eu faço isso. Colocar a mensagem lá no código no Env e no site do GitHub e pegar o token."

- 2026-11-28 · Perguntas 1, 2 e 3 da spec v1 (mock só com `NODE_ENV=test`; texto de falha de rede; tutorial fine-grained, `COPILOT_MODEL` opcional e texto do comentário) → "Aceito todas"

## Perguntas em aberto
- [x] 1. Se o `.env` tiver `COPILOT_PROVIDER=mock` fora dos testes, o que acontece? Sugestão [inferred]: o mock só é aceito quando `NODE_ENV=test`; fora disso, o Copilot usa o GitHub (COP-RL08).
- [x] 2. Falha de rede ou timeout de 30 s: qual texto mostrar? Sugestão [inferred]: "Não foi possível falar com o GitHub Models. Tente de novo." (AC-16).
- [x] 3. O tutorial ensina o token fine-grained (Settings → Developer settings → Fine-grained tokens → permissão Models: Read-only) e cita `COPILOT_MODEL` como opcional? Sugestão [inferred]: sim aos dois, e o comentário do `.env.example` diz: "# Copilot: GitHub Models. Como criar o GITHUB_TOKEN: README, seção Copilot."
