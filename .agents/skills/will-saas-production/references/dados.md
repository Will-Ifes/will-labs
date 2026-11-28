# Dados e integridade

## Modelagem
- Relacionamentos com chaves estrangeiras; `NOT NULL`, `UNIQUE` e `CHECK` expressam as regras que nunca podem ser violadas (ex.: `estoque >= 0`).
- Índices para as consultas reais (filtros por tenant, chaves de busca, ordenação); confira com `EXPLAIN`.
- Campos de auditoria (`created_at`, `updated_at`, autor) onde houver responsabilidade.

## Concorrência (o caso da última unidade)
- Validar quantidade no frontend ou com `SELECT` seguido de `UPDATE` em código **não** impede venda dupla.
- Use operação atômica (`UPDATE … SET estoque = estoque - 1 WHERE id = $1 AND estoque > 0` e confira linhas afetadas), `SELECT … FOR UPDATE` dentro de transação, ou versão otimista (`version`) com 409 em conflito.
- Transações curtas; conheça o nível de isolamento (Read Committed é o padrão do PostgreSQL) e quando precisa de mais. Referência: https://www.postgresql.org/docs/current/transaction-iso.html
- Teste concorrente: duas requisições simultâneas pela mesma unidade, só uma vence.

## Dinheiro
- Nunca `float`/`double`. Inteiro em centavos ou `NUMERIC/DECIMAL` com escala fixa; arredondamento explícito e documentado.
- Moeda junto do valor quando houver mais de uma.

## Migrations
- Versionadas e revisadas; nada de alterar banco à mão em produção.
- Compatíveis com a versão anterior do código (expand → migrar dados → contract): adicionar coluna anulável antes de exigir; não renomear/remover coluna usada pela versão em produção no mesmo deploy. Reverter o código não reverte o banco.
- Migração de dados grande em lotes, com plano de volta.

## Performance
- Evite N+1 (include/join/dataloader); pagine listagens; selecione só as colunas necessárias.
- Pool de conexões dimensionado para o banco (cuidado com serverless abrindo conexões demais).
- Meça antes de otimizar; consulta lenta corrigida costuma valer mais que cache.

## Backup e recuperação
- Backup automático com retenção definida, cópia fora do provedor principal quando o risco justificar.
- Defina RPO (quanto dado pode perder) e RTO (quanto tempo fora do ar) com o dono do produto.
- **Teste a restauração** periodicamente e registre o tempo; backup nunca restaurado não conta. Referência: https://www.postgresql.org/docs/current/backup.html
