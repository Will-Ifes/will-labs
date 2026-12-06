# Mídia cinematográfica e recuperação do sistema

`ExperienceLayout` aceita `visual?: ReactNode`. Quando fornecido, substitui somente a cena padrão e entrega a composição à biblioteca; a marca, os textos, a autenticação e a navegação continuam pertencendo ao consumidor. O contrato anterior de `variant`, `contained`, formulário e ações permanece compatível.

`CinematicMedia` exige `poster` e `label`. `src`, `fallbackPoster`, `autoPlay` (padrão `true`), `credits: {label, href}` e `onFailure` são opcionais. O componente é decorativo: não impede a renderização do formulário e não autentica usuários.

`loop` (padrão `false`) habilita repetição nativa; `controls` (padrão `true`) permite ocultar os botões de apresentação. Com `controls={false}`, o autoplay também pode ocorrer em mobile, mantendo as proteções de movimento reduzido, economia de dados e visibilidade. O Wert Flow utiliza `loop` e `controls={false}` por solicitação do produto; os contratos anteriores permanecem compatíveis.

O vídeo é solicitado progressivamente após 1,2 segundo em desktop compatível, respeitando movimento reduzido e economia de dados. Mobile recebe o poster e pode iniciar a apresentação explicitamente. Sem IntersectionObserver, somente reprodução explícita é possível. A reprodução pausa fora da área visível, com a aba oculta e por comando do usuário; pausa manual não é desfeita por mudança de visibilidade. Ao terminar, oferece repetição explícita. O componente desmontado libera o decoder e a fonte. Erros de vídeo preservam o poster; erros de WebP permitem JPEG alternativo. Não há áudio, WebGL ou dependência de motor 3D.

Os assets e sua licença pertencem ao produto. Não incluir modelos, cenas ou nomes comerciais dos consumidores na biblioteca.

`EmptyState.context` distingue `vehicles`, `clients`, `orders`, `quotes`, `finance`, `appointments`, `inventory`, `search`, `filter` e `general`. `variant="error"` conserva semântica de falha; uma busca vazia não substitui indiscriminadamente um cadastro vazio. As ilustrações são decorativas, acompanhadas de título, descrição e ação.

`Banner`, `Toast` e `LoadingState` continuam sendo os contratos para erro/sucesso contextual e skeleton. Sucesso só deve ser solicitado após confirmação da operação; um timeout de escrita não autoriza repetir a mutação automaticamente.

`@will-labs/ui-react/system-fallback.css` atende páginas HTML estáticas independentes do bundle. `boot-recovery.css` fornece um skeleton inicial com caminho de recuperação. Esses arquivos não inferem códigos HTTP: a infraestrutura precisa encaminhar e emitir o status real quando usada como página de indisponibilidade. Os consumidores copiam os arquivos publicados sem implementar um kit paralelo.

Validações: testes de mídia progressiva, pausa manual/visibilidade, movimento reduzido, liberação de recursos, falhas de assets, composição sem provedores de domínio e distinção de contextos. Acessibilidade, assets e desempenho devem ser verificados no produto que fornece a cena.

`ExperienceLayout.presentation` aceita `editorial` (padrão) ou `compact`; a variante compacta posiciona marca, mídia e descrição sem reservar um cabeçalho alto. `legal?: ReactNode` recebe informações adicionais sob o conteúdo, sem impor créditos ao consumidor.

`RotatingText` exige `items: readonly string[]`. Os tempos opcionais são `typingMs=75`, `deletingMs=35`, `holdMs=1700` e `pauseMs=300`. O texto visual digita e apaga os itens em sequência; leitores de tela recebem uma descrição estável. Movimento reduzido exibe o primeiro item completo, sem cursor animado. Temporizadores pausam fora da área visível ou com a aba oculta e são liberados ao desmontar. Uma lista vazia não produz conteúdo.
