# Segurança

Base: OWASP Cheat Sheet Series (https://cheatsheetseries.owasp.org/) e OWASP API Security Top 10.

## Autenticação × autorização
- Autenticação diz **quem** é; autorização diz **o que pode** e **quais dados** acessa. Login funcionando não é segurança.
- Toda leitura, alteração e exclusão por id verifica no **backend** se o objeto pertence ao usuário/tenant atual (proteção contra IDOR/BOLA). Filtre a consulta pelo tenant (`where: { id, tenantId }`), não busque e compare depois quando der para evitar.
- Recurso de outro tenant: responda 404 (não revela existência) ou 403, de forma consistente.
- Esconder botão ou proteger rota no frontend é UX, não proteção.
- Teste obrigatório para todo recurso com dono: usuário A tenta ler, alterar e excluir recurso de B e falha.

## Multi-tenancy e permissões
- O tenant vem da sessão/token validado, nunca do corpo ou da query enviada pelo cliente.
- RBAC (papéis) para o comum; ABAC (atributos: dono, status, horário) quando a regra depende do objeto. Centralize a checagem num ponto (guard/policy), não espalhada.
- Considere Row Level Security do PostgreSQL como segunda barreira em dados sensíveis.

## Sessões e credenciais
- Sessão com expiração, renovação e revogação (logout invalida no servidor; troca de senha derruba outras sessões).
- Cookies de sessão: `HttpOnly`, `Secure`, `SameSite=Lax` ou `Strict`. JWT em localStorage fica exposto a XSS; prefira cookie.
- Senhas: Argon2id (ou bcrypt/scrypt com custo adequado). Nunca MD5/SHA puro. Hash não é criptografia: senha usa hash; dado que precisa ser lido de volta usa criptografia.
- Não implemente criptografia própria; use bibliotecas consolidadas.
- MFA para contas administrativas e, quando possível, para todos.
- Limite tentativas de login e recuperação de senha (força bruta), com resposta que não revela se o e-mail existe.

## Entradas e superfícies
- Valide toda entrada no servidor com schema (zod, class-validator, Joi…): tipo, tamanho, formato, enum.
- SQL Injection: só consultas parametrizadas/ORM; nada de concatenar SQL.
- XSS: não use `dangerouslySetInnerHTML`/`innerHTML` com dado de usuário; sanitize quando inevitável; Content-Security-Policy.
- CSRF: `SameSite` + token CSRF em formulários com cookie de sessão.
- SSRF: URL fornecida pelo usuário só para hosts permitidos; bloqueie IPs internos.
- Upload: limite tamanho e tipo verificado pelo conteúdo, nome gerado pelo servidor, fora da pasta pública.
- CORS: lista explícita de origens; nunca `*` com credenciais.
- HTTPS em tudo; cabeçalhos de segurança (HSTS, X-Content-Type-Options, frame-ancestors).
- Criptografe dados sensíveis em repouso quando o risco justificar (documentos, tokens de terceiros).

## Segredos
- Nunca em repositório, log, mensagem de erro, prompt de IA ou bundle do navegador.
- `.env` só local e no `.gitignore`; versione `.env.example` sem valores. Estar em `.env` não torna o valor privado.
- `NEXT_PUBLIC_*`, `VITE_*`, `REACT_APP_*` vão para o navegador: nunca chaves secretas.
- Segredo vazado: revogue e gere outro; remover do Git não basta.

## IA no produto
- Chamadas a modelos pagos passam pelo backend, com cota por usuário (ver `api.md`).
- Trate texto vindo do modelo como entrada não confiável (prompt injection, XSS).
- Não envie dados pessoais de clientes a provedores sem base legal e contrato adequados.
