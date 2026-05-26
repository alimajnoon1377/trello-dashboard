# Trello Dashboard Launcher
# Automatically detects project path - works on any machine

$proj = $PSScriptRoot  # folder where this script lives

# Detect virtual environment (checks common locations)
$venvPaths = @(
    "$proj\venv\Scripts\Activate.ps1",
    "$proj\.venv\Scripts\Activate.ps1",
    (Split-Path $proj) + "\trello\Scripts\Activate.ps1"
)
$activateScript = $venvPaths | Where-Object { Test-Path $_ } | Select-Object -First 1

if ($activateScript) {
    $backendCmd = "Set-Location '$proj'; & '$activateScript'; uvicorn api.index:app --port 8000"
} else {
    # No venv found - try running directly
    $backendCmd = "Set-Location '$proj'; uvicorn api.index:app --port 8000"
}

Write-Host ""
Write-Host " ========================================" -ForegroundColor Cyan
Write-Host "  Trello Dashboard - Starting..." -ForegroundColor Cyan
Write-Host " ========================================" -ForegroundColor Cyan

Write-Host " [1/3] Starting Backend..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", $backendCmd

Start-Sleep -Seconds 4

Write-Host " [2/3] Starting Frontend..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$proj'; npm run dev"

Start-Sleep -Seconds 5

Write-Host " [3/3] Opening browser..." -ForegroundColor Yellow
Start-Process "http://localhost:5173"

Write-Host " Done! Dashboard at http://localhost:5173" -ForegroundColor Green
