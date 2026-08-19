@echo off
set MONGOD=%USERPROFILE%\mongodb-portable\mongodb-win32-x86_64-windows-7.0.14\bin\mongod.exe
set DATA=%USERPROFILE%\mongodb-portable\data
if not exist "%DATA%" mkdir "%DATA%"
"%MONGOD%" --dbpath "%DATA%" --bind_ip 127.0.0.1 --port 27017
