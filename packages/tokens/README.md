# @will-labs/tokens

Tokens de design do Will Labs: variáveis CSS semânticas (`--wl-*`) para cores, espaçamento, raios e fonte, e oito temas (Papel, Floresta, Petróleo, Índigo e Âmbar, em claro e escuro).

## Instalação

```bash
npm install @will-labs/tokens
```

## Uso

Carregue o CSS uma vez na aplicação. O tema é escolhido por atributos no elemento `html`: `data-theme="dark"` e/ou `data-palette="petrol|indigo|amber"`. Sem atributos, vale o tema Papel claro.

```js
import "@will-labs/tokens/semantic.css";
```

```html
<html data-palette="indigo" data-theme="dark"></html>
```

## API pública

| Entrada                          | Conteúdo                                                         |
| -------------------------------- | ---------------------------------------------------------------- |
| `@will-labs/tokens/semantic.css` | Variáveis `--wl-*` e seletores de tema                           |
| `@will-labs/tokens/themes.json`  | Definição dos oito temas (fonte de `semantic.css`)               |
| `@will-labs/tokens/themes.js`    | `themeOptions`: nome, cor de destaque, fundo e modo de cada tema |

`semantic.css` e `themes.js` são gerados por `build.mjs` a partir de `themes.json`; edite só o JSON.

## Limitações

Os temas são validados no catálogo do repositório. Leitores de tela e navegadores além de Chromium, Firefox e WebKit não foram homologados.

Licença MIT.
