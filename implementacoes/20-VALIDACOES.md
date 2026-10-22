# Auditoria de Validações de Dados & Schemas de Entrada
**Documento:** `20-VALIDACOES.md`  
**Data:** 21/10/2026  
**Status:** Mapeamento Crítico (Fragmentação de Regras)  

---

## 1. Diagnóstico do Estado Atual

* **Existe validação centralizada:** NÃO.
* **Existe Zod instalado:** NÃO (Validações são imperativas e manuais).
* **Está completo:** NÃO (Apenas 45% dos formulários possuem checagem prévia; o servidor aceita dados incompletos ou em formatos incorretos).

### Como o Sistema Valida Atualmente:
1. **No Cliente (Formulários):**  
   Funções manuais `validate()` com `if/else` dispersas em componentes React (ex: `cadastro/page.tsx`, `usuarios/page.tsx`).
2. **No Servidor (Server Actions):**  
   Checagens pontuais de strings não vazias (ex: `if (!email) return { error: ... }`).
3. **No Banco de Dados (Prisma / PostgreSQL):**  
   Restrições rígidas de tipo (`NOT NULL`, `UNIQUE`, `DECIMAL`). Quando uma validação escapa do cliente e atinge o banco, o Prisma lança exceções de baixo nível (como `P2002` de violação de unique ou `P2000` de string muito longa), que frequentemente chegam como erro genérico não amigável na tela do operador.

---

## 2. Formulários Auditados e Lacunas de Validação

| Formulário | Validação Cliente | Validação Servidor | Biblioteca Utilizada | Problemas Encontrados |
| :--- | :---: | :---: | :---: | :--- |
| **Login** | Parcial | Parcial | Manual | Não valida formato de e-mail no cliente |
| **Cadastro de Usuário** | Boa | Parcial | Manual | Não exige caracteres especiais na senha |
| **Novo Forno** | Fraca | Mínima | Manual | Aceita capacidade negativa ou zero |
| **Novo Lote de Madeira** | Média | Mínima | Manual | Não valida umidade > 100% ou peso negativo |
| **Novo Sensor IoT** | Fraca | Mínima | Manual | Não valida formato do número de série |
| **Nova Movimentação Estoque**| Fraca | Mínima | Manual | Permite saída de quantidade maior que o saldo |
| **Novo Despacho Frota** | Fraca | Mínima | Manual | Aceita placa fora do padrão Mercosul (ABC1D23) |
| **Novo Pedido Comercial** | Média | Mínima | Manual | Aceita preço unitário negativo ou prazo retroativo|

---

## 3. Vulnerabilidades e Riscos de Integridade

1. **Risco de Incoerência Física Florestal:**  
   * No cadastro de lotes, o operador consegue digitar teor de umidade de `150%` ou peso inicial negativo. O sistema aceita o valor, distorcendo completamente os gráficos de balanço de carbono e rendimento gravimétrico da empresa.
2. **Placas de Veículos Fora de Padrão:**  
   * O campo de placa de caminhão aceita qualquer texto (ex: `"caminhao-do-ze"`). Ao tentar emitir o manifesto eletrônico de frete (MDF-e), a SEFAZ rejeitará imediatamente a emissão.
3. **Formatação de Documentos Fiscais (CNPJ / CPF):**  
   * Não há validação de algoritmo de módulo 11 para CNPJ de empresas e fornecedores, permitindo o cadastro de sequências inválidas como `11.111.111/1111-11`.

---

## 4. Plano de Implementação com Zod

### Passo 1: Instalação e Padronização
Instalar a biblioteca `zod` (`npm install zod`) e criar o diretório centralizador:
`src/lib/schemas/`

### Passo 2: Exemplo de Schemas Industriais Padronizados

#### A. Schema de Matéria-Prima (`src/lib/schemas/lot.ts`)
```ts
import { z } from "zod";

export const createLotSchema = z.object({
  codigo: z.string().min(3, "Código do lote deve ter ao menos 3 caracteres").max(20),
  tipoMadeira: z.string().min(2, "Selecione a espécie da madeira"),
  fornecedor: z.string().min(2, "Informe o fornecedor de biomassa"),
  volumeM3: z.number().positive("Volume em m³ deve ser maior que zero"),
  pesoInicialKg: z.number().min(100, "Peso mínimo para processamento é 100 kg"),
  umidade: z.number().min(5, "Umidade mínima é 5%").max(65, "Umidade máxima aceitável é 65%"),
  numeroDof: z.string().regex(/^\d{8,12}$/, "Número de DOF inválido").optional(),
});
```

#### B. Schema de Transporte & Balança (`src/lib/schemas/transport.ts`)
```ts
import { z } from "zod";

export const createTransportSchema = z.object({
  placaVeiculo: z.string().regex(/^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$/, "Placa deve seguir o padrão Mercosul (ex: ABC1D23)"),
  nomeMotorista: z.string().min(3, "Nome do motorista deve ter no mínimo 3 caracteres"),
  pesoBrutoKg: z.number().positive("Peso bruto deve ser positivo"),
  pesoTaraKg: z.number().positive("Peso da tara deve ser positivo"),
}).refine((data) => data.pesoBrutoKg > data.pesoTaraKg, {
  message: "O peso bruto deve ser estritamente maior que a tara do caminhão",
  path: ["pesoBrutoKg"],
});
```

### Passo 3: Integração com React Hook Form
* Nos formulários do cliente, adotar `@hookform/resolvers/zod`:
  * Validação instantânea enquanto o operador digita.
  * Mensagens de erro em vermelho abaixo exatamente do campo incorreto.
  * Botão de submit desabilitado automaticamente enquanto o formulário contiver erros de validação.
