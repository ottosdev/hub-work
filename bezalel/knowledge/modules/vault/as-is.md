---
module: vault
name: Cofre
updated: 2026-11-28
read_at: d9bf204
---

# Cofre: como está

## Resumo
Guarda senhas, tokens, chaves SSH e notas cifrados com AES-256-GCM a partir de uma senha mestra (scrypt). Desbloqueia por 10 min de inatividade; revela um item por vez; favoritar e excluir. [confirmed] (src/server/vault/*; README.md)

## Telas e rotas
- `/cofre`: bloqueio, linhas alinhadas, revelar (15 s) e copiar (limpa em 30 s). [inferred] (README.md)

## Ações e endpoints
- `POST /api/vault/unlock`, `POST /api/vault/lock`, `GET /api/vault/status`. [confirmed] (src/server/vault/service.ts:28-54)
- `GET/POST /api/vault`, `PATCH/DELETE /api/vault/[id]` (favorito/excluir, exigem cofre aberto), `POST /api/vault/[id]/reveal`. [confirmed] (src/app/api/vault/[id]/route.ts; service.ts:56-66)

## Dados
- `vault_items` (type, name, username, secret_ciphertext/iv/tag, favorite, expires) e `vault_meta` (salt, kdf_params, verifier). [confirmed] (001_init.ts:88-105)

## Regras encontradas no código
- Tipo: senha, token, ssh ou nota; nome 1-120; usuário ≤ 200; segredo 1-20.000; validade opcional. [confirmed] (src/server/schemas.ts:14-20)
- Primeiro desbloqueio define a senha mestra (grava só salt e verificador). [confirmed] (service.ts:35-43)
- Senha errada → 401 "Senha mestra incorreta"; cofre fechado → 423 "Cofre bloqueado". [confirmed] (service.ts:17,45)
- Chave só em memória, zerada ao bloquear ou expirar; cookie `wh_vault` httpOnly, SameSite=Strict, path `/api/vault`. [confirmed] (session.ts; service.ts:21-26)
- `status` não renova a sessão. [confirmed] (service.ts:30)

## Testes
- `tests/repositories.test.ts` › "cofre", 2 testes (cifra/decifra e senha errada; listagem sem segredos, seed abre com 1234). [confirmed]
- Sem cobertura: expiração por inatividade e rotas HTTP. [inferred]

## Dúvidas
- [ ] O cookie tem `maxAge` de 10 min fixos desde o desbloqueio e não é renovado; o servidor renova a sessão. Na prática o cofre fecha 10 min após desbloquear, mesmo em uso. Intencional? (service.ts:21-26)
- [ ] Não há como editar um item (só favoritar e excluir) nem trocar a senha mestra. Falta? (src/app/api/vault/[id]/route.ts)
- [ ] O seed usa a senha `1234`. Em uso real, você vai começar com banco sem seed? (README.md)
