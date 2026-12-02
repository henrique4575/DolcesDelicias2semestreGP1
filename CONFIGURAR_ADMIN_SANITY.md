# Configurar o painel de produtos

O site continua no GitHub Pages. A API que grava os produtos no Sanity precisa ficar em um serviço Node separado; o token de escrita fica somente nas variáveis privadas desse serviço.

## 1. Criar o token privado do Sanity

No projeto **Dolce Delícia** (`nz1ne818`), abra **API → Tokens → Add API token**. Crie um token com permissão **Editor** e copie o valor uma vez. Não coloque esse valor em um arquivo do site nem o envie pelo chat.

O dataset a usar é `production1`.

## 2. Publicar a API

Crie um serviço Web no Render ligado a este repositório:

- Runtime: Node
- Build command: `npm install`
- Start command: `node servidor/server.js`

Nas variáveis de ambiente do serviço, configure:

| Nome | Valor |
| --- | --- |
| `SANITY_PROJECT_ID` | `nz1ne818` |
| `SANITY_DATASET` | `production1` |
| `SITE_ORIGIN` | `https://henrique4575.github.io` |
| `ADMIN_PASSWORD` | Crie uma senha forte para o botão Login ADM |
| `SANITY_WRITE_TOKEN` | O token Editor criado no Sanity |

O Render define `PORT` automaticamente. Depois de publicar, copie a URL HTTPS do serviço, por exemplo `https://dolce-delicia-api.onrender.com`.

## 3. Autorizar a leitura pública

No Sanity Manage, abra **API → CORS origins → Add CORS origin** e adicione `https://henrique4575.github.io`. Deixe **Allow credentials** desligado. O site lê o dataset público pelo navegador.

## 4. Ligar o site à API

No arquivo `DolceDelicia/html/Produto/config.js`, substitua o valor vazio de `window.DOLCE_API_URL` pela URL HTTPS do Render, sem barra no final. Salve e envie a alteração ao GitHub. O GitHub Pages publica a nova versão.

## 5. Usar o painel

Abra o site, clique em **Login ADM**, entre com a senha definida em `ADMIN_PASSWORD` e cadastre, edite ou exclua produtos. Os produtos são agrupados por unidade. Para adicionar uma foto, informe uma URL HTTPS da imagem.

Para executar a API localmente, copie `servidor/.env.example` para `servidor/.env`, preencha as mesmas variáveis e execute `INICIAR_SERVIDOR.bat`. O arquivo `.env` é ignorado pelo Git.
