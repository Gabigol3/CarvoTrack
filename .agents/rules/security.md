# CarvoTrack — Diretrizes de Segurança e RBAC

## 1. Controle de Acesso Baseado em Funções (RBAC)

O CarvoTrack possui perfis operacionais distintos. A segurança deve ser tratada no frontend (UX adaptada) e garantida no backend:

| Perfil | Escopo de Permissões |
|---|---|
| **Administrador** | Acesso total, gerenciamento de usuários, parametrizações globais da empresa e faturamento. |
| **Gestor** | Visão estratégica de todas as unidades, relatórios executivos, metas e aprovações de transporte/encomendas. |
| **Engenheiro** | Monitoramento técnico detalhado de fornos, curvas de temperatura, rendimento e calibração de sensores. |
| **Operador** | Registro de lotes, alimentação de fornos, controle de estágios de carbonização e checklist de segurança. |
| **Logística** | Gestão de frotas, pesagem, rotas de transporte e status de entrega de pedidos. |
| **Visualizador** | Acesso somente-leitura a dashboards de acompanhamento e indicadores ambientais. |

## 2. Princípios de Segurança de Interface

- Nunca confie no frontend para esconder dados sensíveis — APIs devem filtrar payloads por perfil.
- Desabilitar ou ocultar botões de ação que o usuário não possui permissão para executar, fornecendo tooltip explicativo quando relevante.
- Sanitização rigorosa de inputs e formulários.
- Prevenção de injeções em buscas e filtros dinâmicos.
