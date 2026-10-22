# Auditoria de Testes Automatizados & Qualidade de Software
**Documento:** `23-TESTES.md`  
**Data:** 21/10/2026  
**Status:** Inexistente (0% de Cobertura de Testes)  

---

## 1. Diagnóstico do Estado Atual

* **Testes Unitários:** NÃO (0 arquivos de teste encontrados).
* **Testes de Integração:** NÃO.
* **Testes End-to-End (E2E):** NÃO.
* **Framework de Testes Instalado:** NENHUM (Nem Jest, Vitest, Cypress ou Playwright estão no `package.json`).
* **Cobertura Geral de Código:** **0.0%**.

### O Risco Técnico:
Em um software industrial de processo contínuo e gestão ambiental, a ausência de testes automatizados significa que qualquer alteração em:
1. Cálculos de rendimento gravimétrico (`kg carvão / kg madeira`).
2. Balanço de carbono e equivalência GHG Protocol (`CO2 evitado`).
3. Cálculos de cubicagem estéreo florestal.
4. Permissões de exclusão de usuários e fornos.
Pode introduzir regressões silenciosas graves sem que a equipe perceba até que dados incorretos sejam emitidos em relatórios fiscais ou para auditorias florestais (FSC/IBAMA).

---

## 2. Matriz de Cenários Críticos que Exigem Testes Imediatos

| Módulo | Cenário de Teste | Tipo de Teste | Criticidade |
| :--- | :--- | :---: | :---: |
| **Cálculo de Rendimento** | Garantir que `(carvaoKg / madeiraKg) * 100` trate divisão por zero e umidade | Unitário | 🔴 Crítico |
| **Autenticação** | Rejeitar senhas incorretas e impedir login de usuários desativados | Integração | 🔴 Crítico |
| **Proteção RBAC** | Garantir que `operador` e `visualizador` recebam `403 Forbidden` ao tentar deletar fornos | Integração | 🔴 Crítico |
| **Trava do Último Admin**| Impedir exclusão do único usuário com perfil `admin` | Unitário / Ação | 🔴 Crítico |
| **Transição de Status** | Impedir abertura de forno em temperatura superior a 60°C (Risco de Incêndio) | Unitário | 🔴 Crítico |
| **Fluxo Completo de Fornada**| Iniciar forno -> Injetar telemetria -> Encerrar fornada -> Creditar estoque | E2E | 🟠 Alto |
| **Geração de PDF** | Validar que o gerador jsPDF não lance exceção com listas vazias | Unitário | 🟡 Médio |
| **Validação de Formulários**| Impedir submissão de lote com umidade negativa ou placa de caminhão inválida | Componente | 🟡 Médio |

---

## 3. Arquitetura de Testes Recomendada

```
CarvoTrack/
├── tests/
│   ├── unit/                    <-- Vitest (Rápido, puro TypeScript)
│   │   ├── yield-calculator.test.ts
│   │   ├── carbon-balance.test.ts
│   │   ├── permissions.test.ts
│   │   └── wood-cubage.test.ts
│   ├── integration/             <-- Vitest + Prisma Test Environment
│   │   ├── auth-actions.test.ts
│   │   ├── furnace-lifecycle.test.ts
│   │   └── stock-movement.test.ts
│   └── e2e/                     <-- Playwright (Navegador real)
│       ├── login-flow.spec.ts
│       ├── create-lot-and-furnace.spec.ts
│       └── export-reports.spec.ts
```

---

## 4. Plano de Configuração das Ferramentas

### Passo 1: Instalação do Vitest
```bash
npm install -D vitest @vitejs/plugin-react jsdom @testing-library/react @testing-library/jest-dom
```
Criar `vitest.config.ts`:
```ts
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: "./tests/setup.ts",
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
```

### Passo 2: Instalação do Playwright para E2E
```bash
npm install -D @playwright/test
npx playwright install
```

### Passo 3: Adicionar Scripts no `package.json`
```json
"scripts": {
  "test": "vitest",
  "test:run": "vitest run",
  "test:coverage": "vitest run --coverage",
  "test:e2e": "playwright test"
}
```

### Passo 4: Integração Contínua (CI com GitHub Actions)
Criar workflow `.github/workflows/test.yml` para rodar `npm run lint`, `npx tsc --noEmit` e `npm run test:run` a cada Pull Request, garantindo que nenhum código quebrado suba para produção.
