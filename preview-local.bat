@echo off
cd /d "%~dp0"
where py >nul 2>nul
if %errorlevel%==0 (
  start "HealingCityLab" http://127.0.0.1:8765/
  py -3 -m http.server 8765
) else (
  where python >nul 2>nul
  if %errorlevel%==0 (
    start "HealingCityLab" http://127.0.0.1:8765/
    python -m http.server 8765
  ) else (
    echo Please install Python 3 first, then run this file again.
    pause
  )
)
