@echo off
echo Cleaning npm cache...
call npm cache clean --force

echo.
echo Starting Expo development server...
echo.
call npx expo start

pause
