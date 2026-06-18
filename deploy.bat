@echo off

REM Restore GitHub remote if it was lost after extracting a fresh archive
git remote get-url origin >nul 2>&1 || git remote add origin https://github.com/cirich34-ui/dnd-sheet.git

set /p COMMIT_MSG="Commit message: "

if "%COMMIT_MSG%"=="" (
    echo Commit message cannot be empty!
    pause
    exit /b 1
)

git add .
git commit -m "%COMMIT_MSG%"
git push -u origin main

echo.
echo Done! Changes pushed to GitHub.
pause
 