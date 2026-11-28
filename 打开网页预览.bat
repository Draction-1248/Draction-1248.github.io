@echo off
chcp 65001 >nul
cd /d "%~dp0"

REM 成品入口是 index.html（以原站存档删改而来），用 8012 端口避开被占用的 8000
powershell -NoProfile -Command "$ok = $true; try { $r = Invoke-WebRequest -Uri 'http://127.0.0.1:8012/index.html' -TimeoutSec 3 } catch { $ok = $false }; if (-not $ok) { Start-Process python -ArgumentList '-m','http.server','8012','--bind','127.0.0.1' -WorkingDirectory '%~dp0' -WindowStyle Hidden }"
timeout /t 2 /nobreak >nul

start "" "msedge" "http://127.0.0.1:8012/index.html"
