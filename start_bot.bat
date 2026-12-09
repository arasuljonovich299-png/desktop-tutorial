@echo off
chcp 65001 >nul
cd /d "%~dp0"
title Javohir bot
rem FreeLLMAPI (AI) ishlamayotgan bo'lsa, uni alohida oynada ochamiz
powershell -NoProfile -Command "try { Invoke-WebRequest -UseBasicParsing -TimeoutSec 3 http://127.0.0.1:3001/ | Out-Null; exit 0 } catch { exit 1 }"
if errorlevel 1 start "FreeLLMAPI" /min "C:\Users\user\ai-tools\bin\freellmapi.cmd"
timeout /t 8 >nul
:loop
.venv\Scripts\python -m bot.main
echo Bot to'xtadi, 5 soniyadan keyin qayta ishga tushadi...
timeout /t 5 >nul
goto loop
