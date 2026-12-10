@echo off
rem Abre a apresentacao em tela cheia, com os videos liberados para tocar sozinhos COM SOM.
rem (usa um perfil separado do navegador, para a liberacao valer mesmo com o Chrome ja aberto)
set "ARQ=%~dp0apresentacao\index.html"
set "PERFIL=%LOCALAPPDATA%\RecitalNatal-Navegador"
if exist "%ProgramFiles%\Google\Chrome\Application\chrome.exe" (
  start "" "%ProgramFiles%\Google\Chrome\Application\chrome.exe" --autoplay-policy=no-user-gesture-required --start-fullscreen --no-first-run --no-default-browser-check --disable-session-crashed-bubble --user-data-dir="%PERFIL%" "%ARQ%"
  goto :eof
)
if exist "%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe" (
  start "" "%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe" --autoplay-policy=no-user-gesture-required --start-fullscreen --no-first-run --no-default-browser-check --disable-session-crashed-bubble --user-data-dir="%PERFIL%" "%ARQ%"
  goto :eof
)
start "" "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe" --autoplay-policy=no-user-gesture-required --start-fullscreen --no-first-run --no-default-browser-check --user-data-dir="%PERFIL%" "%ARQ%"
