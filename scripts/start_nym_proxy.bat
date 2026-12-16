@echo off
setlocal
title ShadowDesk - Nym Mixnet SOCKS5 Client (127.0.0.1:1080)

set NYM_DIR=%~dp0nym-bin
if not exist "%NYM_DIR%" mkdir "%NYM_DIR%"

echo ========================================================
echo  SHADOWDESK - INITIALISATION DU TUNNEL NYM MIXNET (5 HOPS)
echo ========================================================

if not exist "%NYM_DIR%\nym-socks5-client.exe" (
    echo [1/3] Telechargement de nym-socks5-client pour Windows...
    powershell -Command "$release = Invoke-RestMethod -Uri 'https://api.github.com/repos/nymtech/nym/releases?per_page=15'; $asset = ($release | ForEach-Object { $_.assets } | Where-Object { $_.name -match 'nym-socks5-client.*windows.*exe$' } | Select-Object -First 1); if (-not $asset) { Write-Error 'Binaire Windows introuvable automatiquement.'; exit 1 }; Invoke-WebRequest -Uri $asset.browser_download_url -OutFile '%NYM_DIR%\nym-socks5-client.exe'"
    if errorlevel 1 (
        echo [ERREUR] Telechargement auto impossible. Place nym-socks5-client.exe dans %NYM_DIR%
        pause
        exit /b 1
    )
)

echo [2/3] Initialisation de l'identite locale Nym...
"%NYM_DIR%\nym-socks5-client.exe" init --id shadowdesk-client --provider auto 2>nul

echo [3/3] Demarrage du proxy SOCKS5 sur 127.0.0.1:1080...
echo Laisse ce terminal ouvert pendant l'utilisation de ShadowDesk.
"%NYM_DIR%\nym-socks5-client.exe" run --id shadowdesk-client --port 1080

pause