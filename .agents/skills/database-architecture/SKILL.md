---
name: database-architecture
description: Modelo relacional PostgreSQL e esquemas Prisma para CarvoTrack, cobrindo empresas, unidades industriais, fornos, lotes de madeira, carbonização e emissões.
---

# Database Architecture Skill — CarvoTrack

Esta skill define a modelagem de dados relacional para o backend NestJS + PostgreSQL + Prisma.

## 1. Hierarquia de Entidades

```
Company (Empresa)
  └── Unit (Unidade Fabril / Carvoaria)
        ├── User (Operadores, Engenheiros, Gestores)
        ├── Furnace (Fornos)
        │     └── SensorMeasurement (Série temporal de temperaturas)
        ├── WoodLot (Lotes de Madeira recebidos)
        ├── ProductionBatch (Ciclos de Carbonização / Bateladas)
        ├── Inventory (Estoque de Madeira e Carvão)
        ├── Order (Encomendas de Clientes)
        │     └── Transport (Entregas e Logística)
        └── EmissionRecord (Cálculos de CO₂ evitado e conformidade)
```

## 2. Padrões de Modelagem

- Identificadores únicos com UUIDs ou CUIDs.
- Timestamps de auditoria (`createdAt`, `updatedAt`, `deletedAt` para soft deletes).
- Índices em chaves estrangeiras e campos de filtro frequente (`unitId`, `status`, `timestamp`).
- Campos de medição e peso sempre com precisão decimal adequada (`Decimal(10,2)`).
