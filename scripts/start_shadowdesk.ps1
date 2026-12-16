Write-Host "=== DEMARRAGE DE SHADOWDESK (NYM MIXNET + FASTAPI + REACT) ===" -ForegroundColor Cyan

$port1080 = Get-NetTCPConnection -LocalPort 1080 -ErrorAction SilentlyContinue
if (-not $port1080) {
    Write-Host "[1/3] Lancement du client Nym SOCKS5 (5 sauts) dans WSL..." -ForegroundColor Yellow
    Start-Process wsl -ArgumentList "-e bash -c 'cd ~/nym-bin && ./nym-socks5-client run --id shadowdesk-client --port 1080'" -WindowStyle Minimized
    Start-Sleep -Seconds 8
} else {
    Write-Host "[1/3] Tunnel Nym SOCKS5 deja actif sur 127.0.0.1:1080." -ForegroundColor Green
}

Write-Host "[2/3] Lancement du backend FastAPI (port 8000)..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd C:\Users\David\shadowdesk-privacy\backend; `$py = Get-ChildItem -Path . -Recurse -Filter 'python.exe' -ErrorAction SilentlyContinue | Select-Object -First 1 -ExpandProperty FullName; if (-not `$py) { `$py = 'python' }; & `$py -m uvicorn app.main:app --host 127.0.0.1 --port 8000"

Write-Host "[3/3] Lancement du terminal ShadowDesk (port 5173)..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd C:\Users\David\shadowdesk-privacy\frontend; npm run dev"

Start-Sleep -Seconds 3
Start-Process "http://localhost:5173"
Write-Host "ShadowDesk operationnel sur http://localhost:5173" -ForegroundColor Green
