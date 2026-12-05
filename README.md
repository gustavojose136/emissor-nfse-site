<div align="center">

<img src="img/icone-256.png" width="96" alt="Ícone do Emissor NFS-e" />

# Emissor NFS-e

**Nota fiscal de serviço emitida em segundos, sem precisar abrir o portal**

<img src="https://img.shields.io/badge/Windows-0078D4?style=for-the-badge&logo=windows&logoColor=white" alt="Windows" />
<img src="https://img.shields.io/badge/WhatsApp_(Cloud)-25D366?style=for-the-badge&logo=whatsapp&logoColor=white" alt="WhatsApp" />
<img src="https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white" alt="HTML5" />
<img src="https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white" alt="CSS3" />
<img src="https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black" alt="JavaScript" />
<img src="https://img.shields.io/badge/GitHub_Pages-222222?style=for-the-badge&logo=githubpages&logoColor=white" alt="GitHub Pages" />

</div>

---

## 🧾 O que é

O **Emissor NFS-e** é um app para Windows que emite notas fiscais de serviço eletrônicas sem passar pelo portal: você digita o CNPJ do cliente e nome, endereço e serviço vêm das notas anteriores. Este repositório é a **página comercial** do produto, com download do instalador, recursos, planos, instalação e dúvidas frequentes.

- ⚡ **Emitir uma nota:** preenchimento automático a partir do histórico do cliente
- 📦 **Enviar um lote:** uma planilha com até 2.000 notas de uma vez
- 🔎 **Acompanhar as notas:** todas as notas da empresa, emitidas no app ou no portal, com busca e filtros
- 🏢 **Cuidar das empresas:** um perfil por CNPJ, com serviço padrão, impostos do regime e certificado
- 💬 **Plano Cloud (em breve):** emissão pelo WhatsApp, de qualquer lugar

## 🖼️ Telas do app

<table>
  <tr>
    <td><img src="img/telas/emitir.webp" alt="Emitir uma nota" /></td>
    <td><img src="img/telas/lote.webp" alt="Enviar um lote" /></td>
  </tr>
  <tr>
    <td align="center"><b>Emitir uma nota</b></td>
    <td align="center"><b>Enviar um lote</b></td>
  </tr>
  <tr>
    <td><img src="img/telas/notas.webp" alt="Acompanhar as notas" /></td>
    <td><img src="img/telas/empresas.webp" alt="Cuidar das empresas" /></td>
  </tr>
  <tr>
    <td align="center"><b>Acompanhar as notas</b></td>
    <td align="center"><b>Cuidar das empresas</b></td>
  </tr>
</table>

<sub>Telas reais do app, com dados fictícios.</sub>

---

## 🛠️ Para desenvolvedores

O site é feito em HTML, CSS e JavaScript puros, sem build, então dá para hospedar em qualquer lugar (Netlify, Vercel, Cloudflare Pages, GitHub Pages ou uma hospedagem comum).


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

### Ver no computador

```powershell
python -m http.server 5095 --directory .
```

e abra http://localhost:5095.

### GitHub Pages

O site é publicado pelo workflow `.github/workflows/pages.yml` a cada push na `main`
(em Settings › Pages, a origem deve ser **GitHub Actions**). Endereço: `https://<usuário>.github.io/<repositório>/`.

O instalador **não** vai para o Pages nem para o git: ele fica nas **Releases** do repositório
(`https://github.com/<usuário>/<repositório>/releases/download/v<versão>/EmissorNfse-Instalador-<versão>.exe`).

### Publicar uma versão nova do app

1. No projeto do emissor: suba o `<Version>` do `NfseNacional.Desktop.csproj` e rode `.\tools\publicar-desktop.ps1`.
2. Aqui: `.\tools\atualizar-download.ps1 -Repositorio <usuário>/<repositório> -CriarRelease -Novidades "o que mudou"`
   (cria a release com o instalador e atualiza `versao.json`, `atualizacao.json` e os links da página).
3. `git commit` e `git push`: o Pages publica sozinho.

O app instalado procura atualização em `UrlAtualizacao` (no `%LOCALAPPDATA%\NfseNacional\desktop.json`):
aponte para `https://<usuário>.github.io/<repositório>/atualizacao.json`.

Em outra hospedagem, use `-Dominio https://SEU-DOMINIO` no lugar de `-Repositorio`: o `.exe` vai para `downloads\`
e sobe junto com o site.

### Antes de divulgar

- Troque `contato@seudominio.com.br` (botão "Entrar na lista de espera") pelo seu e-mail ou por um formulário.
