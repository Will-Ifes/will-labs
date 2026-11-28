# Operação e crescimento

## Ambientes
- Desenvolvimento, homologação e produção separados, com bancos e segredos diferentes. Dado real de produção não vai para dev sem anonimização.
- Configuração por variável de ambiente validada na inicialização (falha cedo se faltar).

## Entrega
- CI em todo PR: formatação, lint, tipos, testes (unitários, integração, E2E dos fluxos críticos), build, auditoria de dependências e varredura de segredos.
- Deploy automatizado e repetível; rollback ensaiado. Lembre: rollback de código não desfaz migration (ver `dados.md`).
- Feature flags para mudança arriscada.

## Observabilidade
- Health check (`/health` vivo e `/ready` com dependências).
- Logs estruturados com id de correlação, sem dados pessoais ou segredos.
- Métricas (latência p50/p95/p99, taxa de erro, saturação) e traces; OpenTelemetry como padrão aberto (https://opentelemetry.io/).
- Alertas acionáveis com dono; erro do usuário rastreado (Sentry ou similar).
- Referência de prática: https://sre.google/books/

## Crescimento
- Não prepare para milhões antes do primeiro cliente, mas conheça os limites do plano/infra escolhidos (conexões, memória, cold start, cotas).
- Antes de cache, fila, réplica ou servidor maior: identifique o gargalo com medição (consulta lenta, N+1, requisições repetidas do frontend).
- Teste de carga nos fluxos críticos antes de lançamento ou campanha.
- Custo: orçamento mensal, alerta e revisão por cliente/feature; custo é requisito.

## Segredos em operação
- Gerenciador de segredos do provedor; rotação; menor privilégio para cada serviço e pessoa.
