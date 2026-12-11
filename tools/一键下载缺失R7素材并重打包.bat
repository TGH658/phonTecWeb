@echo off
chcp 65001 >nul
setlocal
cd /d "%~dp0"
echo Healing City Lab R10 素材恢复 / 部署重新打包
echo 请先在同目录的“缺失R7素材待补清单.csv”中填入可访问的原素材HTTPS链接。
where py >nul 2>nul
if not errorlevel 1 (
  py -3 "%~dp0recover_assets_and_repack.py"
) else (
  python "%~dp0recover_assets_and_repack.py"
)
echo.
echo 完成后请在网站文件夹的上一级目录查看新的 ZIP 和素材恢复记录。
pause
