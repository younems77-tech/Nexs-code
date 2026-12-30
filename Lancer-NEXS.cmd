@echo off
setlocal
cd /d "%~dp0"
where node.exe >nul 2>nul
if errorlevel 1 goto missing
node -e "process.exit(Number(process.versions.node.split('.')[0]) >= 22 ? 0 : 1)"
if errorlevel 1 goto missing
node "%~dp0nexs.mjs"
if errorlevel 1 pause
exit /b
:missing
echo NEXS Code necessite Node.js 22 ou plus recent.
echo Installe la version LTS du site officiel puis relance ce fichier.
echo https://nodejs.org/fr/download
pause
exit /b 1
