---
name: react-migration
description: Migrar uma view ou componente existente do guia Will Labs para React, usando o histórico do Git como referência quando necessário.
---

# Migração React

Localize a implementação atual em `apps/site` ou `packages/ui-react`. Se precisar consultar uma view removida, procure sua versão anterior no histórico do Git. Compare estrutura, proporções, tokens, tipografia, cores, espaços, responsividade, interação e acessibilidade antes de editar. Preserve o que já funciona; adapte somente estado, props e ciclo de vida necessários ao React. Reutilize componentes e estilos existentes. Valide o contrato e compare a mesma view, tema e viewport no navegador. Registre o que permaneceu divergente sem chamar a migração de concluída.
