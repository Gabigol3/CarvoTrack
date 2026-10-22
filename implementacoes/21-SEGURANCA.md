# Auditoria Completa de Segurança da Informação & Proteção de Dados
**Documento:** `21-SEGURANCA.md`  
**Data:** 21/10/2026  
**Status:** Mapeamento de Risco Alto / Crítico  

---

## 1. Matriz de Auditoria de Segurança

| Vetor de Segurança | Status Atual | Nível de Risco | Vulnerabilidade Encontrada |
| :--- | :---: | :---: | :--- |
| **Login & Credenciais** | 🟡 Parcial | 🟠 Alto | SHA-256 estático sem salt; vulnerável a rainbow tables |
| **Logout** | 🟡 Parcial | 🟡 Médio | Apenas limpa localStorage; servidor não invalida nada |
| **Tokens JWT** | ✖ Inexistente | 🔴 Crítico | Sessão não utiliza tokens assinados com segredo criptográfico |
| **Cookies de Sessão** | ✖ Inexistente | 🔴 Crítico | Ausência de cookies `HttpOnly; Secure; SameSite=Lax` |
| **Middleware de Proteção**| ✖ Inexistente | 🔴 Crítico | Sem `middleware.ts`; rotas acessíveis via URL direta |
| **RBAC no Servidor** | ✖ Inexistente | 🔴 Crítico | Server Actions não checam cargo do solicitante |
| **Proteção de Rotas** | 🟡 Apenas UI | 🔴 Crítico | Ocultação de links na barra lateral, mas rotas abertas |
| **Proteção de APIs** | ✖ Inexistente | 🔴 Crítico | Não há autenticação Bearer ou API Keys estruturadas |
| **Validação de Entrada** | 🟡 Manual | 🟠 Alto | Sem Zod; entradas numéricas aceitam negativos |
| **Sanitização contra XSS**| 🟢 Seguro | 🟢 Baixo | React escapa strings nativamente via JSX |
| **Proteção contra SQLi** | 🟢 Seguro | 🟢 Baixo | Prisma ORM utiliza prepared statements parametrizados |
| **Rate Limiting** | ✖ Inexistente | 🟠 Alto | Endpoints vulneráveis a ataques de força bruta |
| **Headers de Segurança** | 🟡 Padrão | 🟡 Médio | Falta CSP, HSTS, X-Frame-Options no `next.config.ts` |
| **Conformidade LGPD** | 🟡 Parcial | 🟡 Médio | Falta política de privacidade e termo de consentimento |

---

## 2. Diagnóstico Detalhado das Vulnerabilidades Críticas

### 🔴 1. Broken Object Level Authorization (BOLA / IDOR)
Nas Server Actions atuais (como `deleteUserAction(id)`, `updateFurnaceAction(id, patch)` e `deleteLotAction(id)`), qualquer usuário autenticado pode passar o `id` pertencente a outra empresa ou outro operador e efetuar a exclusão/edição.
* **Impacto:** Destruição maliciosa de dados de outras carvoarias concorrentes na mesma base multi-tenant.
* **Mitigação:** Toda query no Prisma deve obrigatoriamente validar a propriedade do registro:
  ```ts
  where: { id: targetId, unidade: { empresaId: sessionUser.empresaId } }
  ```

### 🔴 2. Ausência de Cabeçalhos HTTP de Segurança
O arquivo `next.config.ts` não possui headers customizados de proteção contra ataques clássicos da web:
* Falta `Content-Security-Policy (CSP)`.
* Falta `X-Content-Type-Options: nosniff`.
* Falta `X-Frame-Options: DENY` (Proteção contra Clickjacking).
* Falta `Strict-Transport-Security (HSTS)` para forçar tráfego HTTPS.

### 🟠 3. Exposição de Variáveis de Ambiente no Cliente
* Verificado: Variáveis críticas no `.env` como `DATABASE_URL` não possuem o prefixo `NEXT_PUBLIC_`, o que é positivo (não vazam para o bundle JavaScript do navegador).
* No entanto, o arquivo `src/lib/prisma.ts` inicializa o cliente e expõe logs de queries SQL completas no terminal de desenvolvimento.

---

## 3. Plano de Endurecimento da Aplicação (Hardening Checklist)

### A. Configurar Headers de Segurança em `next.config.ts`
```ts
// next.config.ts
const securityHeaders = [
  { key: "X-DNS-Prefetch-Control", value: "on" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "origin-when-cross-origin" },
];

const nextConfig = {
  async headers() {
    return [{ source: "/(.*)", headers: securityHeaders }];
  },
};
```

### B. Implementar Rate Limiting no Login
* Configurar limite máximo de 5 tentativas consecutivas de senha por IP / E-mail em uma janela de 10 minutos.
* Após 5 falhas, bloquear a conta temporariamente por 15 minutos e alertar o administrador.

### C. Higienização de Strings e Nomes de Arquivos
* Para uploads de comprovantes de frete, fotos e PDFs de licenças ambientais, sanitizar o nome do arquivo para evitar Path Traversal (`../../etc/passwd`):
  * Gerar hash UUID para o nome físico do arquivo no storage (`${uuidv4()}.pdf`).
  * Validar MIME Type no servidor (rejeitar extensões `.exe`, `.bat`, `.sh` ou `.js`).

### D. Criptografia em Repouso de Dados Sensíveis
* Adicionar criptografia de campos sensíveis (como telefones de emergência, CPFs e dados de contato de clientes) utilizando AES-256-GCM antes de persistir no banco de dados.
