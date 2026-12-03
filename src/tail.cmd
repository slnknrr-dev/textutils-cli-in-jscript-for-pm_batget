@setlocal
@set "TEXTUTILS_OUT=%TEMP%\textutils.%RANDOM%%RANDOM%%RANDOM%.out"
@"%SystemRoot%\System32\cscript.exe" //nologo //job:tail "%~dp0textutils.wsf" %*
@set "TEXTUTILS_RC=%ERRORLEVEL%"
@if exist "%TEXTUTILS_OUT%" (@type "%TEXTUTILS_OUT%"&@del "%TEXTUTILS_OUT%" >NUL 2>NUL)
@endlocal&@exit /b %TEXTUTILS_RC%
