# Arquitetura e escolha de stack

## Regra
Comece pelo problema, não pela tecnologia. Cada peça precisa nomear o gargalo real que resolve **agora**; tecnologia "para o futuro" vai para o backlog.

## Ponto de partida padrão
- Monólito modular organizado por domínio (módulos com fronteiras claras) + PostgreSQL. Atende a maioria dos SaaS até muitos clientes.
- Microsserviços, Kafka, Redis, Kubernetes, filas e réplicas só com evidência: fila acumulando, latência medida, equipe separada, requisito de isolamento. Sem evidência, recomende a versão simples e explique quando migrar.
- Use a stack que o projeto já usa. Trocar framework, ORM ou banco exige motivo medido e autorização.

## Critérios para escolher ou adicionar tecnologia
Responda por escrito (ADR curta quando houver alternativas reais):
maturidade e documentação; performance e custo de infraestrutura; facilidade de manutenção; segurança e ecossistema de bibliotecas; capacidade de evolução; dependência de fornecedor (lock-in) e saída possível; licença.
Confira versões e APIs na documentação oficial (Context7 quando disponível), não na memória.

## Princípios sem dogma
SOLID, KISS, DRY e YAGNI orientam, não obrigam. Nem toda função precisa de interface, factory e três camadas. Duplicação pequena é melhor que abstração errada. Abstraia quando houver o segundo ou terceiro caso real.

## Manutenibilidade com IA
- Antes de criar arquivo, helper ou dependência, procure se já existe no projeto. Reutilize.
- Siga os padrões do repositório (nomes, pastas, tipagem estrita). Não introduza um segundo jeito de fazer a mesma coisa.
- Nova dependência: verifique manutenção, licença, tamanho, vulnerabilidades conhecidas e se a biblioteca padrão resolve.
- Registre decisões arquiteturais (ADR) e atualize a documentação que a mudança torna falsa.
- Sem gambiarras silenciosas: se for paliativo, marque como tal e registre a pendência.
