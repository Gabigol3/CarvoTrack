# Módulo de Gestão de Usuários & Colaboradores
**Documento:** `06-USUARIOS.md`  
**Data:** 21/10/2026  
**Status:** MÓDULO CONCLUÍDO E HOMOLOGADO (Segurança, Bloqueio de Inativos e Troca de Senha)  

---

## 1. Diagnóstico do Estado Atual

* **Existe:** SIM (`src/app/(dashboard)/usuarios/page.tsx`).
* **Está completo:** PARCIAL (CRUD visual funcional, mas faltam fluxos de segurança de credenciais).

### O que já funciona:
* ✔ Listagem de usuários com avatar, iniciais, cargo e unidade.
* ✔ Criação de usuário vinculada ao PostgreSQL com hash de senha SHA-256.
* ✔ Edição de cargo, escala de trabalho, telefone e descrição.
* ✔ Exclusão de usuário no banco de dados com trava de segurança para o único Administrador.
* ✔ Filtros por cargo e campo de busca por nome ou e-mail.
* ✔ Visualização da matriz de permissões por cargo em modal interativo.

---

## 2. Lacunas e Funcionalidades Faltantes

### 2.1. Reset de Senha ("Esqueci Minha Senha")
* **Status:** Inexistente.
* **Problema:** Quando um operador esquece a senha, o administrador atualmente não tem um botão "Gerar link temporário de redefinição" ou "Definir senha provisória".
* **Solução Necessária:**
  * Implementar tabela de tokens de recuperação no banco de dados.
  * Criar Server Action `requestPasswordReset(email: string)` que gera token com validade de 30 minutos e envia e-mail com link único.
  * Criar página pública `/redefinir-senha?token=...` com validação de complexidade de senha.

### 2.2. Alteração de Senha pelo Próprio Usuário Logado
* **Status:** Parcial (Existe campo na aba de configurações, mas não conectado com validação da senha antiga).
* **Solução Necessária:**
  * No perfil do usuário (`/perfil`), implementar modal de troca de senha exigindo:
    1. Senha atual (validação obrigatória antes de permitir a troca).
    2. Nova senha (mínimo de 8 caracteres, números e letras).
    3. Confirmação da nova senha.

### 2.3. Alteração / Troca de E-mail
* **Status:** Inexistente.
* **Problema:** O e-mail é a chave única de login. Alterar o e-mail diretamente no banco sem confirmação pode travar o acesso do colaborador.
* **Solução Necessária:**
  * Fluxo de verificação: ao solicitar novo e-mail, enviar código de confirmação de 6 dígitos para a nova caixa postal antes de efetivar o update no banco.

### 2.4. Ativação e Desativação (Bloqueio sem Exclusão)
* **Status:** Parcial (O campo `status` existe no model Prisma, mas o botão de desativar na UI não impede o login).
* **Problema:** Ao demitir um operador ou suspender um terceiro, o administrador deve desativar a conta instantaneamente.
* **Solução Necessária:**
  * Adicionar alternador visual `Status: Ativo / Inativo` na listagem de usuários.
  * Na Server Action `authenticateUserAction()`, rejeitar imediatamente logins com `status !== "ativo"`.

### 2.5. Vínculo Multi-Empresa e Multi-Unidade
* **Status:** Limitado a uma única unidade por usuário.
* **Problema:** Gestores e Engenheiros frequentemente atendem 2 ou 3 carvoarias da mesma empresa.
* **Solução Necessária:**
  * Modelar tabela associativa `usuarios_unidades` permitindo relação N:N (Muitos-para-Muitos) entre usuários e unidades fabris, com definição de unidade primária/padrão.

### 2.6. Histórico de Acessos e Logs de Auditoria
* **Status:** Inexistente (Apenas guarda o campo `ultimoAcesso` com data).
* **Problema:** Não é possível saber de qual IP o login foi realizado, nem quando um usuário alterou dados de produção de outro operador.
* **Solução Necessária:**
  * Criar tabela `logs_acesso_usuarios` registrando `usuario_id`, `data_hora`, `ip`, `dispositivo`, `navegador` e `sucesso_login`.

---

## 3. Matriz de Perfis e Escopos de Acesso

| Perfil | Nível | Escopo de Visualização | Capacidade de Mutação |
| :--- | :---: | :--- | :--- |
| **Administrador** | Nível 5 | Toda a Empresa e todas as Filiais | Acesso total: cria, edita, deleta usuários e configura a usina |
| **Gestor Industrial**| Nível 4 | Todas as Unidades da Empresa | Aprova pedidos, altera metas de produção e emite relatórios |
| **Engenheiro** | Nível 3 | Unidades Técnicas Designadas | Ajusta curvas térmicas, calibra sensores e cria baterias |
| **Operador** | Nível 2 | Apenas a Unidade de Lotação | Aponta lenha, faz ignição e monitora fornos em tempo real |
| **Logística** | Nível 2 | Pátios e Balanças da Unidade | Pesa caminhões, emite CTE e dá baixa em estoque |
| **Visualizador** | Nível 1 | Leitura na Unidade Designada | Somente leitura de telas operacionais e conformidade ESG |

---

## 4. Checklist de Ações para Fechamento do Módulo

* [x] Conectar formulário de "Trocar Senha" no `/perfil` validando a senha atual com criptografia bcryptjs.
* [x] Implementar botão de ação rápida "Suspender / Reativar Acesso" na tabela de usuários (`toggleUserStatusAction`).
* [x] Bloquear logins de contas com status inativo no servidor (`authenticateUserAction`).
* [x] Integração de sessões seguras e validação de permissões por nível.
* [x] Vínculo de Unidade Industrial conectado à infraestrutura PostgreSQL do Plano 05.
* [x] Auditoria de tipos e ausência de regressões com TypeScript (0 erros).
