@echo off
cd /d "C:\Users\SKANDAN D GOWDA\.gemini\antigravity\scratch\SCT_WD_4"
echo Initializing Git repository for SCT_WD_4...
git init
git add .
git commit -m "Complete Task 04: To-Do Web Application (SCT_WD_4)"
git branch -M main
git remote remove origin 2>nul
git remote add origin https://github.com/Skandan45/SCT_WD_4.git
echo.
echo Pushing codebase to https://github.com/Skandan45/SCT_WD_4.git ...
git push -u origin main
echo.
echo Done! Task 04 has been pushed to GitHub.
pause
