# Contratos de API

## Status HTTP corretos (nunca 200 para tudo)
| Código | Quando |
|---|---|
| 200 | sucesso com corpo |
| 201 | recurso criado (com `Location` ou o recurso) |
| 202 | aceito para processamento assíncrono |
| 204 | sucesso sem corpo |
| 400 | requisição malformada |
| 401 | sem autenticação ou credencial inválida |
| 403 | autenticado, mas sem permissão |
| 404 | não existe (ou não pertence ao tenant) |
| 409 | conflito de estado (duplicado, versão desatualizada, estoque já vendido) |
| 422 | sintaxe ok, regra de validação falhou |
| 429 | limite de requisições (com `Retry-After`) |
| 500 | erro inesperado do servidor |
| 502 / 503 / 504 | upstream inválido / serviço indisponível / timeout do upstream |
Referência: https://developer.mozilla.org/en-US/docs/Web/HTTP/Status

## Erros padronizados
- Problem Details (RFC 9457, https://www.rfc-editor.org/rfc/rfc9457.html): `type`, `title`, `status`, `detail`, `instance`, mais `errors` por campo.
- Mensagem útil para o usuário, sem stack trace, SQL ou segredo. Log interno com id de correlação, devolvido na resposta.

## Contrato
- Valide entrada (ver `seguranca.md`) e saída (não devolva campos internos como hash de senha ou tenantId de outro).
- Paginação em toda listagem (cursor ou limit/offset com máximo), ordenação estável.
- Documente com OpenAPI; mantenha tipos compartilhados entre front e back quando o projeto permitir.
- Versione mudanças incompatíveis; não quebre clientes existentes sem aviso.
- Idempotência em criação que o cliente pode reenviar (`Idempotency-Key`).

## Integrações externas
- Timeout explícito em toda chamada de rede; retry só em erro transitório, com backoff e limite; circuit breaker quando o serviço for crítico.
- Mapeie falhas do upstream para 502/503/504, não para 500 genérico.

## APIs pagas por consumo (IA inclusive)
- Rate limiting por usuário e por tenant, cota diária/mensal e limite de tamanho de entrada/saída.
- Proteção contra loop: limite de chamadas por job, deduplicação e kill switch por configuração.
- Alerta de faturamento **e** limite efetivo de gasto no provedor; alerta sozinho não para cobrança.
- Registre custo estimado por chamada para saber quanto cada cliente consome.
