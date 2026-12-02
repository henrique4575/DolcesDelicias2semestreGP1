@echo off
echo O acesso ADM agora usa a senha definida como ADMIN_PASSWORD no servidor.
if not exist "%~dp0servidor\.env" copy /y "%~dp0servidor\.env.example" "%~dp0servidor\.env" >nul
notepad "%~dp0servidor\.env"
pause
