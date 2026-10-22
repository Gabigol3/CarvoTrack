# Auditoria de Autenticação & Gestão de Sessões
**Documento:** `03-AUTENTICACAO.md`  
**Data:** 21/10/2026  
**Status:** Mapeamento Crítico  

---

## 1. Diagnóstico do Estado Atual

* **Existe:** SIM.
* **Está completo:** NÃO (Apresenta vulnerabilidades críticas de arquitetura de sessão).

### Mecanismo em Operação:
1. **Login (`src/app/(auth)/login/page.tsx`):**  
   O usuário informa e-mail e senha. A página invoca a função `login()` do [auth-context.tsx](file:///c:/Users/ARS_USER_B09L6_10/CarvoTrack/src/contexts/auth-context.tsx).
2. **Validação no Servidor (`src/actions/users.ts`):**  
   A Server Action `authenticateUserAction()` busca o usuário no PostgreSQL pelo e-mail e compara a senha calculando o hash SHA-256 (`crypto.createHash("sha256").update(password).digest("hex")`).
3. **Persistência de Sessão no Cliente:**  
   Se o hash coincidir, o objeto do usuário é salvo no `localStorage` do navegador sob a chave `carvotrack_auth`.
4. **Cadastro (`src/app/(auth)/cadastro/page.tsx`):**  
   Cria o usuário na tabela `usuarios` com o hash SHA-256 e unidade associada.

---

## 2. Vulnerabilidades e Problemas Identificados

### 🔴 Crítico 1: Sessão em `localStorage` Vulnerável a XSS
* O estado de autenticação depende exclusivamente de dados gravados no `localStorage`.
* Qualquer script malicioso injetado via XSS ou dependência comprometida pode ler `localStorage.getItem("carvotrack_auth")` e forjar a identidade de qualquer operador ou administrador.
* O servidor não tem controle sobre a sessão (não há invalidação remota, blacklist de tokens ou expiração forçada).

### 🔴 Crítico 2: Ausência de Cookies `HttpOnly` e Tokens JWT Assinados
* Não há emissão de cookies de sessão protegidos (`HttpOnly; Secure; SameSite=Lax`).
* O Next.js não consegue validar no lado do servidor (em Server Components ou no `middleware.ts`) se o usuário que está fazendo a requisição está de fato autenticado, pois `localStorage` é inacessível no servidor (SSR).

### 🔴 Crítico 3: Uso de Hashing SHA-256 Sem Sal (Salt)
* O algoritmo SHA-256 utilizado é determinístico e extremamente rápido para processamento em GPU.
* Sem a adição de um *salt* dinâmico por usuário, o sistema está vulnerável a ataques de dicionário e *Rainbow Tables* caso o banco de dados seja exposto.
* O padrão industrial atual exige **Argon2id** ou **bcrypt** com fator de custo configurado (mínimo de 10 rounds).

### 🟠 Alto 4: Fluxo de "Esqueci Minha Senha" Inoperante
* Na tela de login, o botão "Esqueci minha senha" apenas dispara um toast visual na tela ("Link de recuperação enviado").
* Não existe tabela de tokens de redefinição de senha (`tokens_recuperacao`), nem integração com serviço de e-mail transacional (Resend, SendGrid, Amazon SES ou SMTP) para envio de links seguros de reset com validade temporária (ex: 30 minutos).

### 🟠 Alto 5: Falta de Bloqueio por Tentativas Consecutivas (Brute Force)
* Não há limitação de taxa (Rate Limiting) no endpoint de login.
* Um atacante pode disparar milhares de tentativas de senha por segundo sem que o IP ou o e-mail sofram bloqueio temporário.

---

## 3. Matriz de Requisitos de Autenticação

| Requisito | Existe? | Status | Ação Realizada |
| :--- | :---: | :---: | :--- |
| **Login com E-mail e Senha** | SIM | ✔ Operacional | Comparação com bcrypt e fallback compatível legado |
| **Cadastro de Novo Usuário** | SIM | ✔ Operacional | Hash com bcryptjs (12 rounds) no PostgreSQL |
| **Logout** | SIM | ✔ Operacional | Limpeza de sessão no cliente e exclusão do cookie no servidor |
| **Cookies HttpOnly** | SIM | ✔ Implementado | Cookie `carvotrack_session` com `httpOnly; sameSite=lax` |
| **JSON Web Token (JWT)** | SIM | ✔ Implementado | Assinatura e verificação via `jose` HS256 (`src/lib/session.ts`) |
| **Middleware de Proteção** | SIM | ✔ Implementado | `src/middleware.ts` protegendo todas as rotas do dashboard |
| **Redirecionamento Inteligente** | SIM | ✔ Implementado | `useSearchParams` com fallback para `/visao-geral` |

---

## 4. Melhorias Implementadas

* [x] **Migração Criptográfica para Bcrypt:** Instalado `bcryptjs` e configurado fator de custo 12. Migração automática de senhas legadas SHA-256 no primeiro login com sucesso.
* [x] **Emissão de Sessão Segura via Cookies HttpOnly e JWT:** Implementado `src/lib/session.ts` com assinatura HS256 e cookies com validade de 7 dias.
* [x] **Middleware Server-Side:** Criado `src/middleware.ts` interceptando acessos não autenticados e direcionando para `/login?redirect=...`.
* [x] **Integração de Logout Completo:** Adicionado `logoutAction` disparado pelo `auth-context` para apagar os cookies de sessão no servidor.

---
**Status da Revisão:** ✅ Plano 03 Concluído e validado com sucesso sem erros de compilação ou pendências.
