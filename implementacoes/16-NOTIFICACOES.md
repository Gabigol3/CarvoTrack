# Módulo de Notificações, Avisos & Alertas Industriais
**Documento:** `16-NOTIFICACOES.md`  
**Data:** 21/10/2026  
**Status:** Módulo em Estado Inicial / Simulado  

---

## 1. Diagnóstico do Módulo

* **Existe:** PARCIAL (Existe apenas o ícone de sino no cabeçalho e toasts voláteis via biblioteca local).
* **Está completo:** NÃO (20% implementado; os avisos são estáticos e não há persistência no banco de dados).

### Situação Atual:
1. **Sino de Notificações no Cabeçalho (`src/components/layout/header.tsx`):**  
   Ao clicar no ícone de sino, abre-se um popover flutuante contendo uma única notificação fixa no código: *"Ciclo em andamento — Sistema de telemetria operacional ativo e monitorando"*. Ao clicar em "Marcar como lidas", o popover apenas fecha e exibe um toast.
2. **Sistema de Toasts (`src/lib/toast.ts`):**  
   Utiliza eventos customizados no DOM (`window.dispatchEvent(new CustomEvent("carvotrack-toast"))`) para avisos rápidos que somem após 4 segundos. Não há histórico consultável.

---

## 2. Problemas Encontrados na Auditoria

1. **Ausência de Model de Notificações no Prisma / PostgreSQL:**  
   Não existe a tabela `notificacoes` no banco de dados. Qualquer alerta crítico gerado durante a madrugada (ex: forno F-03 com superaquecimento de 580°C) é perdido se o operador não estiver com a tela aberta naquele exato segundo.
2. **Sem Suporte a Web Push Notifications (PWA / Service Worker):**  
   Se o encarregado de pátio estiver com o celular no bolso ou se a tela do tablet estiver desligada, ele não recebe nenhuma notificação nativa do sistema operacional.
3. **Falta de Integração Multicanal (WhatsApp / SMS / E-mail de Emergência):**  
   Em acidentes industriais com fogo em carvoaria ou rompimento de tubulação de alcatrão, a liderança técnica precisa ser acionada imediatamente por canais externos (API da Twilio ou Z-API para WhatsApp).
4. **Sem Filtro por Severidade de Alerta:**  
   Não há diferenciação clara entre:
   * 🟢 *Informativo:* Lote LOT-04 finalizado com sucesso.
   * 🟡 *Atenção:* Forno F-01 atingiu 450°C (iniciar procedimento de abafamento em 30 min).
   * 🔴 *Emergência:* Fuga térmica no Forno F-04 (> 550°C) — risco iminente de perda de carga!

---

## 3. Melhorias e Funcionalidades a Implementar

### A. Criação da Tabela `notificacoes` no Prisma
```prisma
model Notificacao {
  id        String   @id @default(uuid())
  unidadeId String   @map("unidade_id")
  usuarioId String?  @map("usuario_id") // Se for direcionada a um operador específico ou null para todos
  titulo    String
  mensagem  String
  tipo      String   @default("info") // "info" | "sucesso" | "alerta" | "urgente"
  lida      Boolean  @default(false)
  linkAcao  String?  @map("link_acao") // Ex: "/fornos/for-02"
  criadoEm  DateTime @default(now()) @map("criado_em")

  unidade Unidade @relation(fields: [unidadeId], references: [id], onDelete: Cascade)
  usuario Usuario? @relation(fields: [usuarioId], references: [id], onDelete: SetNull)

  @@index([unidadeId, lida])
  @@map("notificacoes")
}
```

### B. Central de Notificações Dinâmica no Cabeçalho
* Conectar o botão do sino a uma Server Action `getUnreadNotificationsAction()`:
  * Exibir contador real de mensagens não lidas no badge vermelho.
  * Botão "Marcar todas como lidas" que executa `UPDATE notificacoes SET lida = true`.
  * Clique na notificação redireciona o operador diretamente para o forno ou lote que gerou o alerta.

### C. Sistema de Disparo de Alertas Automáticos (Watchdog Trigger)
* Criar gatilhos automáticos executados quando uma nova leitura de telemetria é gravada:
  * Temperatura > 520°C: Criar notificação `urgente`.
  * Tempo de resfriamento > 96h: Criar notificação `alerta` ("Forno pronto para descarga").
  * Sensor sem sinal > 10 min: Criar notificação `alerta` ("Verificar cabeamento do termopar").

### D. Integração com Web Push Notifications
* Implementar Service Worker e VAPID Keys:
  * Permitir que operadores autorizem notificações no navegador do celular/computador.
  * Notificações de emergência continuam tocando alarme mesmo com o navegador minimizado.
