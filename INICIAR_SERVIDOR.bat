@echo off
cd /d "%~dp0servidor"
if not exist .env copy /y .env.example .env >nul
echo Configure ADMIN_PASSWORD e SANITY_WRITE_TOKEN no arquivo servidor\.env antes de continuar.
notepad .env
echo Iniciando a API em http://127.0.0.1:3333
call node server.js
pause
