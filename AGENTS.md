<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Regras Imutáveis do Projeto (CarvoTrack)

As seguintes regras devem ser rigorosamente seguidas por todos os agentes em qualquer modificação ou criação de novo código:

1. **NÃO CRIAR DADOS FICTÍCIOS**: Não popule o sistema com dados "mockados" sem necessidade. O foco deve ser na lógica e estrutura real.
2. **BOTÕES DEVERÃO SEMPRE FUNCIONAR**: Se você criar um botão ou elemento interativo que deve executar uma ação (por exemplo, "limpar cache", "aplicar alteração", "salvar", "apagar"), você **obrigatoriamente** já deve implementar a função e a lógica completa por trás desse elemento. Não crie botões "mortos" (sem `onClick` funcional ou sem a lógica correspondente amarrada a eles).
