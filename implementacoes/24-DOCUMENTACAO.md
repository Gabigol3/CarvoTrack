# Auditoria de Documentação Técnica, Manuais & Governança
**Documento:** `24-DOCUMENTACAO.md`  
**Data:** 21/10/2026  
**Status:** Mapeamento de Lacunas de Documentação  

---

## 1. Diagnóstico do Estado Atual

* **README.md do Projeto:** SIM (3.116 bytes, descreve visão geral e stack técnica).
* **Guia de Regras do Agente (AGENTS.md):** SIM (Contém regras de não criar dados mockados e botões sempre funcionais).
* **Dicionário de Dados do Banco:** PARCIAL (`tabelas BD.txt`, 4.226 bytes).
* **Manual do Usuário / Operador:** PARCIAL (`/ajuda` com FAQ básico).
* **Documentação de API (OpenAPI / Swagger):** NÃO.
* **Diagrama de Entidade-Relacionamento (ERD):** NÃO.
* **Runbook de Deploy & Operação (Infraestrutura):** NÃO.
* **Manual de Calibração de Hardware IoT:** NÃO.

---

## 2. Lacunas Críticas Identificadas

1. **Ausência de Diagrama de Arquitetura e Fluxo de Dados:**  
   Não há um diagrama visual demonstrando como os dados transitam desde os sensores de termopar na carvoaria, passando pelo microcontrolador, ingressando no Next.js Server Action e persistindo no PostgreSQL Neon.
2. **Inexistência de Manual Operacional do Chão de Fábrica:**  
   A carvoaria emprega operadores de forno que muitas vezes não têm familiaridade avançada com sistemas web. O sistema precisa de um manual ilustrado passo a passo com telas reais explicando:
   * Como dar entrada na lenha que chegou no caminhão.
   * Como iniciar o ciclo de secagem e acompanhar a curva térmica.
   * Quando fechar os dampers de ar e iniciar o abafamento do forno.
   * Como registrar a pesagem final e descarregar o carvão.
3. **Falta de Documentação de Variáveis de Ambiente e Configuração de Produção:**  
   O arquivo `.env.example` lista apenas `DATABASE_URL`. Faltam variáveis indispensáveis para um ambiente corporativo:
   * `AUTH_SECRET` (Chave para assinatura JWT).
   * `NEXT_PUBLIC_APP_URL` (URL canônica da aplicação).
   * `RESEND_API_KEY` ou `SMTP_URL` (Serviço de e-mails de recuperação de senha).
   * `S3_BUCKET_NAME`, `S3_ACCESS_KEY`, `S3_SECRET_KEY` (Armazenamento de relatórios e laudos).
   * `API_TELEMETRY_TOKEN` (Segredo para validação de sensores IoT).

---

## 3. Estrutura de Documentação a Ser Desenvolvida

### 3.1. Diagrama de Entidade-Relacionamento (Mermaid ERD)
Deverá ser inserido na documentação técnica oficial:
```mermaid
erDiagram
    EMPRESAS ||--o{ UNIDADES : "possui filiais"
    UNIDADES ||--o{ USUARIOS : "emprega"
    UNIDADES ||--o{ FORNOS : "opera"
    UNIDADES ||--o{ LOTES_MADEIRA : "estoca lenha"
    UNIDADES ||--o{ ESTOQUES : "armazena carvao"
    UNIDADES ||--o{ PEDIDOS : "vende"
    UNIDADES ||--o{ REGISTROS_EMISSOES : "audita ESG"
    FORNOS ||--o{ SENSORES : "monitorado por"
    FORNOS ||--o{ MEDICOES_SENSORES : "gera telemetria"
    FORNOS ||--o{ CICLOS_PRODUCAO : "executa fornadas"
    LOTES_MADEIRA ||--o{ CICLOS_PRODUCAO : "consome biomassa"
    USUARIOS ||--o{ CICLOS_PRODUCAO : "opera"
    PEDIDOS ||--o{ TRANSPORTES : "despachado por"
```

### 3.2. Manual de Calibração e Instalação de Hardware
Guia em PDF para técnicos de instrumentação contendo:
* Pinout de ligação do termopar tipo K no amplificador MAX6675 / MAX31865.
* Esquema elétrico da caixa hermética à prova de poeira e intempéries (IP67).
* Procedimento de calibração em banho térmico de aferição (0°C e 100°C).
* Configuração do Wi-Fi industrial / LoRaWAN para envio de telemetria.

### 3.3. Runbook de Recuperação de Desastres (DRP)
* Procedimento de restauração de backup point-in-time no Neon PostgreSQL.
* Rotação de credenciais de banco de dados e chaves de criptografia.
* Procedimento em caso de falha de conexão na carvoaria (operação em modo offline no PWA).
