@echo off
cd /d "%~dp0servidor"
if not exist .env copy /y .env.example .env >nul
findstr /b /c:"ADMIN_PASSWORD_HASH=scrypt" .env >nul
if errorlevel 1 (
  echo Nenhum administrador configurado. Vamos criar agora.
  call node criar-admin.js
)
findstr /b /c:"SANITY_WRITE_TOKEN=COLE_AQUI" .env >nul
if not errorlevel 1 (
  echo Abra servidor\.env e troque COLE_AQUI_O_TOKEN pelo token Editor do Sanity. Depois execute este arquivo de novo.
  notepad .env
  pause
  exit /b 1
)
echo Iniciando a API em http://127.0.0.1:3333
call node server.js
pause
