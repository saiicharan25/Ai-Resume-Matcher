Write-Host "============================================" -ForegroundColor Cyan
Write-Host "  ResuMatch AI - Starting All Services     " -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""

# ── STEP 0: Kill any leftover processes on ports 8000, 8080, 5173 ─────────────
Write-Host "[0/3] Clearing ports 8000, 8080, 5173..." -ForegroundColor Magenta

foreach ($portNum in @(8000, 8080, 5173)) {
    $conns = Get-NetTCPConnection -LocalPort $portNum -State Listen -ErrorAction SilentlyContinue
    foreach ($conn in $conns) {
        $procId = $conn.OwningProcess
        if ($procId -and $procId -ne 0) {
            Write-Host "  Killing process $procId on port $portNum..." -ForegroundColor DarkGray
            taskkill /F /PID $procId 2>$null | Out-Null
        }
    }
}

# Kill any orphaned python processes (uvicorn spawns child workers)
Get-Process python -ErrorAction SilentlyContinue | ForEach-Object {
    Write-Host "  Killing orphaned Python process $($_.Id)..." -ForegroundColor DarkGray
    taskkill /F /PID $_.Id 2>$null | Out-Null
}

Write-Host "  All ports cleared." -ForegroundColor Green
Start-Sleep -Seconds 2

# ── STEP 1: Python ML Service ─────────────────────────────────────────────────
Write-Host ""
Write-Host "[1/3] Starting Python ML Service (port 8000)..." -ForegroundColor Yellow
$pyDir = Join-Path $PSScriptRoot "fastapi-service"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$pyDir'; .venv\Scripts\python -m uvicorn main:app --host 0.0.0.0 --port 8000"

Write-Host "  Waiting 12 seconds for ML model to load..." -ForegroundColor DarkGray
Start-Sleep -Seconds 12

# ── STEP 2: Spring Boot Backend ───────────────────────────────────────────────
Write-Host ""
Write-Host "[2/3] Starting Spring Boot Backend (port 8080)..." -ForegroundColor Yellow
$javaDir = Join-Path $PSScriptRoot "backend-spring"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$javaDir'; .\mvnw.cmd spring-boot:run"

Write-Host "  Waiting 25 seconds for Spring Boot to start..." -ForegroundColor DarkGray
Start-Sleep -Seconds 25

# ── STEP 3: React Frontend ────────────────────────────────────────────────────
Write-Host ""
Write-Host "[3/3] Starting React Frontend (port 5173)..." -ForegroundColor Yellow
$reactDir = Join-Path $PSScriptRoot "frontend-react"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$reactDir'; npm run dev"

Start-Sleep -Seconds 3

# ── Done ──────────────────────────────────────────────────────────────────────
Write-Host ""
Write-Host "============================================" -ForegroundColor Green
Write-Host "  All services launched successfully!      " -ForegroundColor Green
Write-Host "============================================" -ForegroundColor Green
Write-Host ""
Write-Host "  >>> Open this in your browser:" -ForegroundColor White
Write-Host "      http://localhost:5173" -ForegroundColor Cyan
Write-Host ""
Write-Host "  Spring Boot API : http://localhost:8080" -ForegroundColor DarkGray
Write-Host "  Python ML Docs  : http://127.0.0.1:8000/docs" -ForegroundColor DarkGray
Write-Host "  H2 DB Console   : http://localhost:8080/h2-console" -ForegroundColor DarkGray
Write-Host ""
