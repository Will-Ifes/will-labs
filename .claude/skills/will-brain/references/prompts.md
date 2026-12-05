# Engenharia de prompt interna

## 1. Reescrita interna do pedido (sempre, em silêncio)
Transforme a mensagem num brief antes de agir. Para tarefa trivial, uma linha basta.
```
Objetivo provável: <resultado que o usuário quer, não a ação literal>
Pedido melhorado: <1–3 frases, fiel à intenção, sem ampliar custo/escopo>
Contexto já conhecido: <decisões e fatos da conversa e do repositório>
Restrições: <explícitas do usuário + regras do projeto>
Fora de escopo: <o que não fazer>
Critérios de aceite: <verificáveis>
Casos de falha: <o que nunca pode acontecer; erros, duplicação, permissões>
Rota: <skills, ferramentas, agentes, modelo/esforço>
Verificação: <comandos e evidência esperada>
```
Técnicas a aplicar na reescrita:
- Troque verbos vagos ("melhore", "arrume") por resultado mensurável ou pergunte uma vez.
- Separe sintoma de causa e solução nomeada de objetivo.
- Use fatos do repositório e da conversa no lugar de suposições; cite a fonte quando decidir por ela.
- Mantenha as palavras do usuário para o que ele foi explícito.
- Se reinterpretou algo material, diga em uma frase na resposta.

## 2. Prompt para um agente delegado
```
Objetivo: <uma frase>
Contexto mínimo: <o que já se sabe; caminhos de partida; o que já foi descartado>
Faça: <passos ou critério de parada>
Não faça: <editar arquivos, instalar, rodar suíte completa, ler pastas X…>
Devolva (contrato de saída): <formato exato, limite de linhas>
```
Contratos de saída comuns:
- Explorer: "Até 15 linhas: `arquivo:linha — o que é`, depois uma frase de conclusão. Sem trechos de código."
- Reviewer: "Só achados verificados, mais grave primeiro: `arquivo:linha`, problema, cenário de falha, correção sugerida. Se nada, diga 'sem achados'."
- Planner: "Fatias com objetivo, arquivos prováveis, dependências, skill, modelo/esforço, verificação. Sem prosa extra."

## 3. Prompt de continuação (nova sessão)
```
Continuação de: <tarefa>
Estado: branch <x>, últimos commits <…>; feito: <…>; falta: <…>
Arquivos-chave: <caminhos>
Decisões já tomadas: <…>
Próximo passo: <…>
Verificações pendentes: <comandos>
Sessão recomendada: modelo <…>, esforço <…>
```

## UI/UX review prompt (Codex and Claude)
Given the user acceptance criteria, Will Labs profile, catalog query and diff: identify correction owner; check public props/events/states, composition, tokens, mobile/keyboard/zoom, performance and consumer compatibility. Return only verified blockers with file:line and evidence, then pending checks; do not invent scores, prototype facts or integration status. Keep context scoped to the affected component/view.
