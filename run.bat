@echo off
cd /d "%~dp0"
rem Open the app in the browser 3 seconds later, when the server is up
start "" /min cmd /c "timeout /t 3 /nobreak >nul && start http://127.0.0.1:8765/"
assistant\.venv\Scripts\python.exe assistant\server.py
pause
