@echo off
echo ============================================
echo  ResuMatch AI - Starting All Services
echo ============================================

echo.
echo [1/3] Starting Python ML Service (port 8000)...
start "Python ML Service" cmd /k "cd /d %~dp0fastapi-service && .venv\Scripts\python -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload"

echo Waiting 5 seconds for ML service to initialize...
timeout /t 5 /nobreak > nul

echo.
echo [2/3] Starting Spring Boot Backend (port 8080)...
start "Spring Boot Backend" cmd /k "cd /d %~dp0backend-spring && mvnw.cmd spring-boot:run"

echo Waiting 15 seconds for Spring Boot to start...
timeout /t 15 /nobreak > nul

echo.
echo [3/3] Starting React Frontend (port 5173)...
start "React Frontend" cmd /k "cd /d %~dp0frontend-react && npm run dev"

echo.
echo ============================================
echo  All services starting! Open in browser:
echo  Frontend:    http://localhost:5173
echo  API:         http://localhost:8080
echo  ML Service:  http://localhost:8000/docs
echo  H2 Console:  http://localhost:8080/h2-console
echo ============================================
echo.
pause
