---
bezalel_version: 0.1.0
created: 2026-11-28
mode: existing
language:
  conversation: pt-BR
  documents: pt-BR
  sources: keep-original
---

# Contexto

## Objetivo
- Hub de trabalho local e pessoal: organizar o dia (Hoje), projetos e Kanban, guardar snippets e comandos, registrar o diário de stand-up, manter senhas e tokens num cofre cifrado e ter um Copilot que cria atividades e lê o resumo do dia. [confirmed] (README.md; usuário no init)
- Necessidades do dia a dia: registrar tarefas, cofre para muitas senhas, guardar snippets, registrar diário. [confirmed] (usuário no init)

## Público
- Uma pessoa só: o Otto, rodando local. [confirmed] (usuário no init)
- Multiusuário: não agora; talvez no futuro. [confirmed] (usuário no init)

## Restrições
- Obrigatório: manter a portabilidade SQLite ↔ Postgres (só tipos portáveis; sem JSON, enums nativos ou SQL cru). [confirmed] (README.md; usuário aprovou no init)
- Obrigatório: chave do cofre só na memória do servidor; senha mestra nunca gravada. [confirmed] (README.md; usuário aprovou no init)
- Proibido: nada declarado. [confirmed] (usuário no init)
- Login: haverá, primeiro só para o próprio usuário (usuário único). [confirmed] (usuário no init) Detalhe do método (ex.: senha local) fica para a demanda de login.
- Hospedagem: local por enquanto; talvez no futuro. [confirmed] (usuário no init)
- Copilot: usar o provedor gratuito do GitHub (GitHub Models, token com `models:read`), que já existe em `src/server/copilot/github.ts`. [confirmed] (usuário no init; código)

## Layout e design
- Protótipo de referência: `work-hub.html` na raiz. [confirmed] (usuário no init)
- Design system: tokens OKLCH (tom quente 85°) em `src/app/globals.css`, temas claro e escuro; shadcn new-york customizado em `src/components/ui`; componentes próprios em `src/components/common`. [confirmed] (README.md; components.json; usuário no init)
- Metas de contraste: `ink` ≥ 14:1, `ink-2` ≥ 9:1, `signal` ≥ 5,7:1 (claro) / 6,2:1 (escuro). [confirmed] (README.md)

## Fontes
- Nenhuma documentação externa. A fonte é o usuário e o código. [confirmed] (usuário no init)

## Lacunas abertas
- [ ] Uma conta GitHub Business/Enterprise permite um Copilot melhor (GitHub Models pago pela organização)? Verificar na demanda de integração do Copilot.
- [ ] Método exato do login de usuário único (senha local, outro)? Decidir na demanda de login.
