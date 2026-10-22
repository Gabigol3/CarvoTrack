# Auditoria de APIs & Endpoints de Integração Externa
**Documento:** `19-APIS.md`  
**Data:** 21/10/2026  
**Status:** Módulo Inexistente (Lacuna Crítica de Integração)  

---

## 1. Diagnóstico do Estado Atual

* **Existem Route Handlers (`src/app/api/*`):** NÃO.
* **Existem Server Actions (`src/actions/*`):** SIM (`users.ts`, `furnaces.ts`, `lots.ts`, `orders.ts`, `sensors.ts`, `unit.ts`, `stocks.ts`, `transport.ts`).
* **Está completo:** NÃO (Apenas 35% de cobertura — falta toda a camada de integração de hardware e sistemas externos).

### O Cenário Atual:
O CarvoTrack opera atualmente exclusivamente através de **Server Actions do Next.js**.  
Embora as Server Actions sejam excelentes para comunicação interna entre a interface web e o banco de dados, elas são um protocolo RPC interno do framework Next.js.

### A Consequência:
Sistemas externos **NÃO CONSEGUEM** se comunicar com Server Actions:
1. Sensores IoT físicos (ESP32, Raspberry Pi, CLPs) não conseguem enviar leituras.
2. Balanças rodoviárias industriais não conseguem enviar dados de pesagem.
3. Rastreamento GPS de frotas não consegue enviar coordenadas via Webhook.
4. ERPs das siderúrgicas (SAP S/4HANA, TOTVS Protheus, Senior) não conseguem consultar saldo de carvão ou confirmar pedidos.

---

## 2. Especificação da Arquitetura de APIs Necessária (`/api/v1/*`)

Deverá ser criada a pasta `src/app/api/v1/` com autenticação via **API Key** (`Authorization: Bearer ct_live_...`) ou **HMAC Signature**:

```
src/app/api/
└── v1/
    ├── auth/
    │   ├── login/route.ts
    │   └── refresh/route.ts
    ├── telemetria/
    │   ├── ingestao/route.ts          <-- Hardware IoT (Termopares)
    │   └── stream/route.ts            <-- SSE (Server-Sent Events para o SCADA)
    ├── balanca/
    │   └── pesagem/route.ts           <-- Ticket de Balança Rodoviária
    ├── transportes/
    │   └── webhook-gps/route.ts       <-- Posição da frota
    ├── estoques/
    │   └── route.ts                   <-- Consulta de saldos por ERPs
    └── pedidos/
        └── route.ts                   <-- Integração de compras siderúrgicas
```

---

## 3. Detalhamento dos Endpoints Críticos a Desenvolver

### 3.1. Ingestão de Sensores IoT (`POST /api/v1/telemetria/ingestao`)
* **Finalidade:** Receber leituras de temperatura de múltiplos termopares em lote a cada 30 segundos.
* **Autenticação:** Header `X-Device-Token: tok_esp32_bat01_abc123`.
* **Payload Exemplo:**
  ```json
  {
    "unidade_codigo": "UNI-001",
    "bateria": "BAT-A",
    "timestamp": 1729548000,
    "leituras": [
      { "sensor_codigo": "SEN-TC-01", "forno_codigo": "FOR-01", "temperatura": 342.8 },
      { "sensor_codigo": "SEN-TC-02", "forno_codigo": "FOR-01", "temperatura": 315.0 },
      { "sensor_codigo": "SEN-TC-03", "forno_codigo": "FOR-02", "temperatura": 489.1 }
    ]
  }
  ```
* **Resposta:** `200 OK` `{ "recebidos": 3, "alertas_disparados": 0 }`.

### 3.2. Webhook de Balança Rodoviária (`POST /api/v1/balanca/pesagem`)
* **Finalidade:** Gravar pesagem automática de caminhões de lenha ou carvão.
* **Payload Exemplo:**
  ```json
  {
    "ticket_numero": "TK-2026-9041",
    "placa": "ABC4D89",
    "tipo_operacao": "saida_carvao",
    "peso_tara_kg": 14200,
    "peso_bruto_kg": 42700,
    "peso_liquido_kg": 28500,
    "pedido_codigo": "PED-0089",
    "data_pesagem": "2026-10-21T18:30:00Z"
  }
  ```

### 3.3. Webhook de Posicionamento GPS (`POST /api/v1/transportes/webhook-gps`)
* **Finalidade:** Atualizar o mapa de frotas com telemetria de viagem.
* **Payload Exemplo:**
  ```json
  {
    "placa": "ABC4D89",
    "latitude": -19.9208,
    "longitude": -43.9378,
    "velocidade_kmh": 78,
    "odometro_km": 142850,
    "temperatura_bau_c": 32.5
  }
  ```

### 3.4. Consulta Externa de Estoque (`GET /api/v1/estoques`)
* **Finalidade:** Permitir que o ERP do cliente consulte a disponibilidade de carvão vegetal com especificação química e granulométrica.
* **Query Params:** `?tipo=carvao&categoria=granel`.
* **Resposta:**
  ```json
  {
    "unidade": "Unidade Matriz",
    "saldo_disponivel_toneladas": 85.0,
    "umidade_media_perc": 4.2,
    "carbono_fixo_estimado_perc": 76.5
  }
  ```

---

## 4. Requisitos de Infraestrutura para APIs

* [ ] **Rate Limiting:** Implementar limitador de requisições por IP/Token via `@upstash/ratelimit` ou memória local (máximo de 60 req/min por dispositivo IoT).
* [ ] **CORS Seguro:** Configurar `cors` permitindo apenas origens autorizadas nas integrações B2B.
* [ ] **Documentação Interativa (Swagger / OpenAPI):** Integrar rota `/api/docs` com especificação Swagger para os desenvolvedores das siderúrgicas parceiras.
* [ ] **Validação com Zod:** Validar rigorosamente todos os campos de entrada dos payloads antes de tocar no banco.
