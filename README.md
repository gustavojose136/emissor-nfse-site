# Site do Emissor NFS-e

Página comercial do Emissor NFS-e: download do app para Windows, recursos, plano Cloud (emissão pelo WhatsApp),
planos, instalação e dúvidas. HTML, CSS e JavaScript puros, sem build: dá para hospedar em qualquer lugar
(Netlify, Vercel, Cloudflare Pages, GitHub Pages, uma hospedagem comum).

```
index.html                 a página
css/estilo.css             visual "vidro líquido" (backdrop-filter + luzes de fundo), responsivo
js/site.js                 nota que se monta, conversa do WhatsApp e dados do download
img/                       ícone do app (favicon, apple-touch-icon)
downloads/                 o instalador (fora do git: ~70 MB)
versao.json                versão, link, tamanho e SHA-256 do instalador (lido pela página)
atualizacao.json           manifesto de atualização (lido pelo app instalado)
tools/atualizar-download.ps1   copia o instalador novo e regenera os dois JSON
```

## Ver no computador

```powershell
python -m http.server 5095 --directory .
```

e abra http://localhost:5095.

## GitHub Pages

O site é publicado pelo workflow `.github/workflows/pages.yml` a cada push na `main`
(em Settings › Pages, a origem deve ser **GitHub Actions**). Endereço: `https://<usuário>.github.io/<repositório>/`.

O instalador **não** vai para o Pages nem para o git: ele fica nas **Releases** do repositório
(`https://github.com/<usuário>/<repositório>/releases/download/v<versão>/EmissorNfse-Instalador-<versão>.exe`).

## Publicar uma versão nova do app

1. No projeto do emissor: suba o `<Version>` do `NfseNacional.Desktop.csproj` e rode `.\tools\publicar-desktop.ps1`.
2. Aqui: `.\tools\atualizar-download.ps1 -Repositorio <usuário>/<repositório> -CriarRelease -Novidades "o que mudou"`
   (cria a release com o instalador e atualiza `versao.json`, `atualizacao.json` e os links da página).
3. `git commit` e `git push`: o Pages publica sozinho.

O app instalado procura atualização em `UrlAtualizacao` (no `%LOCALAPPDATA%\NfseNacional\desktop.json`):
aponte para `https://<usuário>.github.io/<repositório>/atualizacao.json`.

Em outra hospedagem, use `-Dominio https://SEU-DOMINIO` no lugar de `-Repositorio`: o `.exe` vai para `downloads\`
e sobe junto com o site.

## Antes de divulgar

- Troque `contato@seudominio.com.br` (botão "Entrar na lista de espera") pelo seu e-mail ou por um formulário.
