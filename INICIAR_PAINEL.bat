@echo off
cd /d "%~dp0admin\painel-sanity"
if not exist node_modules (
  echo Instalando dependencias, aguarde...
  call npm install
)
echo Abrindo o Sanity Studio em http://localhost:3334
call npm run dev
pause
