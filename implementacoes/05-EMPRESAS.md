# Módulo de Gestão de Empresas & Unidades Fabris (Multi-Tenancy)
**Documento:** `05-EMPRESAS.md`  
**Data:** 21/10/2026  
**Status:** Módulo Inexistente na Interface (Requer Implementação Completa)  

---

## 1. Diagnóstico de Existência

* **Existe na Interface (UI):** NÃO.
* **Existe no Banco de Dados:** SIM (Tabelas `empresas` e `unidades` modeladas no Prisma).
* **Está completo:** NÃO (Apenas 20% implementado — funciona apenas como chave estrangeira estática gerada via seed).

### Situação Atual:
Atualmente, o sistema possui apenas uma função utilitária `getOrCreateDefaultUnit()` em `src/actions/unit.ts` que força a criação automática de uma empresa chamada `"CarvoTrack Bioenergia"` com uma única unidade `"Unidade Matriz"`. Não há como cadastrar novas empresas, adicionar filiais ou configurar unidades fabris reais.

---

## 2. Blueprint Completo para o Módulo de Empresas

### 2.1. Arquitetura Multi-Tenant
O CarvoTrack deve operar sob um modelo **Multi-Tenant Hierárquico**:
```
┌────────────────────────────────────────────────────────┐
│                   EMPRESA MATRIZ                       │
│    (Razão Social, CNPJ, Inscrição Estadual, Logo)     │
└───────────────────────────┬────────────────────────────┘
                            │
            ┌───────────────┴───────────────┐
            ▼                               ▼
┌─────────────────────────┐   ┌─────────────────────────┐
│   UNIDADE FABRIL 01     │   │   UNIDADE FABRIL 02     │
│ (Carvoaria Norte - MG)  │   │ (Carvoaria Sul - SP)    │
├─────────────────────────┤   ├─────────────────────────┤
│ • Baterias de Fornos    │   │ • Baterias de Fornos    │
│ • Pátios de Madeira     │   │ • Pátios de Madeira     │
│ • Sensores IoT          │   │ • Sensores IoT          │
│ • Silos de Carvão       │   │ • Silos de Carvão       │
│ • Colaboradores Locais  │   │ • Colaboradores Locais  │
└─────────────────────────┘   └─────────────────────────┘
```

---

## 3. Estrutura de Dados e Relacionamentos

### 3.1. Campos Obrigatórios da Empresa (`empresas`)
* `id`: UUID (Chave primária).
* `nome`: Nome Fantasia (Ex: "BioCarvão Siderúrgica").
* `razaoSocial`: Razão Social completa.
* `cnpj`: CNPJ formatado com validação de dígitos verificadores (único).
* `inscricaoEstadual`: Inscrição Estadual (opcional/obrigatório para transporte).
* `status`: "ativo" | "bloqueado" | "em_implantacao".
* `logoUrl`: Link para imagem do logotipo da empresa.
* `responsavelNome`: Nome do diretor ou gestor técnico responsável.
* `responsavelEmail`: E-mail de contato institucional.
* `responsavelTelefone`: Telefone/WhatsApp do responsável.
* `criadoEm`, `atualizadoEm`, `deletadoEm`: Timestamps de auditoria.

### 3.2. Estrutura das Unidades / Filiais (`unidades`)
* `id`: UUID.
* `empresaId`: Chave estrangeira referenciando `empresas.id`.
* `nome`: Nome da planta (Ex: "Planta Industrial Curvelo - Bateria A").
* `codigo`: Identificador mnemônico único (Ex: `PLT-CRV-01`).
* `tipo`: "matriz" | "filial" | "patio_florestal".
* `cidade`, `estado`, `enderecoCompleto`: Endereço fiscal e de operação.
* `latitude`, `longitude`: Coordenadas geográficas para mapas e clima meteorológico.
* `capacidadeProducaoMensalKg`: Meta de produção em toneladas/mês.
* `ativo`: Booleano para ligar/desligar a unidade.

---

## 4. Gestão de Documentos e Conformidade Florestal

Cada unidade fabril de carvoaria deve permitir o anexo e controle de validade dos seguintes documentos ambientais e regulatórios:
1. **Licença Ambiental de Operação (LO):** Número do processo, órgão emissor (ex: SEMAD/IEF/CETESB) e data de vencimento com alerta automático a 60 dias do prazo.
2. **Cadastro Técnico Federal (CTF / IBAMA):** Certificado de regularidade.
3. **Plano de Suprimento Sustentável (PSS):** Vinculação ao volume anual aprovado de lenha.
4. **Certificação Cadeia de Custódia FSC / PEFC:** Código da certificação para exportação.

---

## 5. Matriz de Permissões para o Módulo de Empresas

| Ação | Administrador Global | Gestor de Empresa | Operador / Outros |
| :--- | :---: | :---: | :---: |
| **Cadastrar Nova Empresa** | ✔ | ✖ | ✖ |
| **Editar Dados da Própria Empresa** | ✔ | ✔ | ✖ |
| **Cadastrar Nova Unidade / Filial** | ✔ | ✔ | ✖ |
| **Alternar Visualização de Unidade** | ✔ | ✔ (Dentro da Empresa) | ✖ (Fixo na Unidade Alocada) |
| **Upload de Licenças Ambientais** | ✔ | ✔ | ✖ |
| **Desativar / Arquivar Unidade** | ✔ | ✖ | ✖ |

---

## 6. Telas e Componentes Desenvolvidos

* [x] **Tela de Gestão de Empresas & Unidades (`/empresas`):** Página completa com abas de Plantas Industriais e Empresas, métricas de fornos e colaboradores, paginação com `ServerPagination` e filtros em tempo real.
* [x] **Modais de Cadastro Integrados ao PostgreSQL:**
  * Modal de Nova Empresa com validação de CNPJ e Razão Social via `createCompanyAction()`.
  * Modal de Nova Planta / Unidade Industrial com vínculo à empresa pai, código mnemônico, UF e coordenadas GPS via `createUnitAction()`.
* [x] **Seletor Global de Unidade no Cabeçalho:**
  * Componente interativo no `src/components/layout/header.tsx` conectado às unidades do banco via `getUnitsAction()`, permitindo troca de contexto operacional em 1 clique com feedback em toast.
* [x] **Navegação na Barra Lateral:** Item "Empresas & Plantas" adicionado no `src/components/layout/sidebar.tsx` com ícone `Building2`.

---
**Status da Revisão:** ✅ Plano 05 Concluído e validado com sucesso sem erros de compilação ou pendências.
