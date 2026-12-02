@echo off
cd /d "%~dp0servidor"
if not exist .env copy /y .env.example .env >nul
call node criar-admin.js
netstat -ano | findstr ":3333" | findstr "LISTENING" >nul
if not errorlevel 1 (
  echo.
  echo O servidor esta aberto. Ele le o novo usuario no proximo login, sem reiniciar.
  echo Se o login ainda falhar, feche o INICIAR_SERVIDOR.bat e abra de novo.
)
pause
