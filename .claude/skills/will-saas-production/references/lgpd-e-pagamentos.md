# LGPD e pagamentos

## LGPD (dados pessoais: nome, CPF, telefone, endereço, documentos, e-mail…)
Antes de criar um campo ou coleta, responda e registre:
1. Precisa mesmo? (minimização) 2. Qual a finalidade? 3. Qual a base legal (art. 7º; dado sensível, art. 11)? 4. Quem acessa? 5. Por quanto tempo fica (retenção) e como é descartado?
- Controle de acesso e trilha de auditoria para dados pessoais.
- Direitos do titular: acesso, correção, exportação (portabilidade) e exclusão/anonimização; deixe o caminho implementável.
- Plano de resposta a incidentes (quem avisa, ANPD e titulares quando cabível).
- Não envie dados reais de clientes a ferramentas de IA, logs ou ambientes de teste sem base legal e contrato.
- Política de privacidade gerada automaticamente não torna o produto adequado; o comportamento do sistema precisa bater com ela.
- Referência: https://www.gov.br/anpd/ . Não afirme conformidade legal; aponte o que precisa de validação jurídica.

## Pagamentos e assinaturas
- Idempotência em toda criação de cobrança (`Idempotency-Key`); o cliente que perde a conexão e tenta de novo não pode ser cobrado duas vezes. Ref.: https://docs.stripe.com/api/idempotent_requests
- Webhooks: valide a assinatura, responda rápido (2xx) e processe de forma idempotente pelo id do evento; aceite eventos duplicados, atrasados e fora de ordem. Ref.: https://docs.stripe.com/webhooks
- O estado do pagamento vem do provedor (webhook/consulta), nunca do redirecionamento do navegador.
- Máquina de estados explícita da assinatura (trial, ativa, inadimplente, cancelada, expirada) e o que o usuário pode fazer em cada uma.
- Conciliação periódica entre o seu banco e o provedor; reembolso e chargeback tratados.
- Valores em centavos inteiros (ver `dados.md`); nunca guarde dados de cartão (use o provedor, PCI).
