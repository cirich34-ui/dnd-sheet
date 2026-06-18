@echo off
chcp 1251 >nul

REM --- esli posle raspakovki novogo arhiva sletela privyazka k GitHub - vosstanovim ee ---
git remote get-url origin >nul 2>&1 || git remote add origin https://github.com/cirich34-ui/dnd-sheet.git

set /p COMMIT_MSG="Введи описание изменений: "

if "%COMMIT_MSG%"=="" (
    echo Описание не может быть пустым!
    pause
    exit /b 1
)

git add .
git commit -m "%COMMIT_MSG%"
git push -u origin main

echo.
echo Готово! Изменения отправлены на GitHub.
pause
