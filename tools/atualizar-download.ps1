# Coloca o instalador mais novo do Emissor NFS-e no site e atualiza os arquivos de versão.
#
# GitHub Pages (recomendado): o instalador vai para as Releases do repositório e o site aponta para lá.
#   .\tools\atualizar-download.ps1 -Repositorio gustavojose136/emissor-nfse-site -CriarRelease -Novidades "O que mudou"
#   (sem -CriarRelease só gera os JSON, para quando a release já existe)
#
# Outra hospedagem (o .exe vai junto com o site, na pasta downloads\):
#   .\tools\atualizar-download.ps1 -Dominio https://emissornfse.com.br -Novidades "O que mudou"
#
# Gera:
#   versao.json        lido pela página: link, versão, tamanho e SHA-256 do instalador
#   atualizacao.json   lido pelo app instalado para se atualizar sozinho
# No app, aponte "UrlAtualizacao" (em %LOCALAPPDATA%\NfseNacional\desktop.json) para <site>/atualizacao.json.
param(
    [string]$Repositorio,
    [string]$Dominio,
    [switch]$CriarRelease,
    [string]$Novidades = "",
    [string]$Instalador
)

$ErrorActionPreference = 'Stop'
$site = Split-Path -Parent $PSScriptRoot
if (-not $Repositorio -and -not $Dominio) { throw "Informe -Repositorio dono/nome (GitHub) ou -Dominio https://... (outra hospedagem)." }

if (-not $Instalador) {
    # Padrão: o instalador mais novo gerado no projeto do emissor (pasta irmã NfseNacional).
    $pasta = Join-Path (Split-Path -Parent $site) 'NfseNacional\artifacts\desktop'
    $Instalador = Get-ChildItem $pasta -Filter 'EmissorNfse-Instalador-*.exe' |
        Sort-Object LastWriteTime -Descending | Select-Object -First 1 -ExpandProperty FullName
    if (-not $Instalador) { throw "Nenhum instalador em $pasta. Rode antes tools\publicar-desktop.ps1 no projeto do emissor." }
}

$arquivo = Get-Item $Instalador
if ($arquivo.Name -notmatch 'EmissorNfse-Instalador-(\d+\.\d+\.\d+)\.exe') { throw "Nome inesperado: $($arquivo.Name)" }
$versao = $Matches[1]
$sha = (Get-FileHash $arquivo.FullName -Algorithm SHA256).Hash.ToLowerInvariant()
$utf8 = [Text.UTF8Encoding]::new($false)

if ($Repositorio) {
    if ($Repositorio -notmatch '^([\w.-]+)/([\w.-]+)$') { throw "Use -Repositorio no formato dono/nome." }
    $dono = $Matches[1]; $nome = $Matches[2]
    $link = "https://github.com/$Repositorio/releases/download/v$versao/$($arquivo.Name)"
    if (-not $Dominio) { $Dominio = "https://$($dono.ToLowerInvariant()).github.io/$nome" }

    if ($CriarRelease) {
        $existe = $true
        try { gh release view "v$versao" --repo $Repositorio *> $null; $existe = $LASTEXITCODE -eq 0 } catch { $existe = $false }
        if ($existe) {
            gh release upload "v$versao" $arquivo.FullName --repo $Repositorio --clobber
        } else {
            $notas = if ($Novidades) { $Novidades } else { "Emissor NFS-e $versao para Windows." }
            $notas += "`n`nSHA-256 do instalador: ``$sha``"
            gh release create "v$versao" $arquivo.FullName --repo $Repositorio --title "Emissor NFS-e $versao" --notes $notas
        }
        if ($LASTEXITCODE -ne 0) { throw "gh release falhou ($LASTEXITCODE)" }
    }
} else {
    $Dominio = $Dominio.TrimEnd('/')
    if ($Dominio -notmatch '^https://') { throw "Use um endereço https (o app só baixa atualização por https)." }
    $downloads = Join-Path $site 'downloads'
    New-Item -ItemType Directory -Force $downloads | Out-Null
    Get-ChildItem $downloads -Filter 'EmissorNfse-Instalador-*.exe' | Where-Object Name -ne $arquivo.Name | Remove-Item
    Copy-Item $arquivo.FullName (Join-Path $downloads $arquivo.Name) -Force
    $link = "downloads/$($arquivo.Name)"
}

$paraPagina = [ordered]@{
    versao = $versao
    arquivo = $link
    bytes = $arquivo.Length
    sha256 = $sha
    data = (Get-Date).ToString('yyyy-MM-dd')
}
[IO.File]::WriteAllText((Join-Path $site 'versao.json'), ($paraPagina | ConvertTo-Json), $utf8)

$linkAbsoluto = if ($link -match '^https://') { $link } else { "$Dominio/$link" }
$paraApp = [ordered]@{
    versao = $versao
    instalador = $linkAbsoluto
    novidades = $Novidades
}
[IO.File]::WriteAllText((Join-Path $site 'atualizacao.json'), ($paraApp | ConvertTo-Json), $utf8)

# Os links fixos da página (para quem abre sem JavaScript) passam a apontar para o instalador novo.
$index = Join-Path $site 'index.html'
$html = [IO.File]::ReadAllText($index, $utf8)
$html = $html -replace '(https://github\.com/[\w.-]+/[\w.-]+/releases/download/v[\d.]+/|downloads/)EmissorNfse-Instalador-\d+\.\d+\.\d+\.exe', $link
$html = $html -replace 'Versão \d+\.\d+\.\d+', "Versão $versao"
[IO.File]::WriteAllText($index, $html, $utf8)

Write-Host "Instalador $versao ($([math]::Round($arquivo.Length / 1MB)) MB): $link" -ForegroundColor Green
Write-Host "SHA-256: $sha"
Write-Host "Site: $Dominio   Manifesto do app: $Dominio/atualizacao.json"
