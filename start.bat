@echo off
setlocal EnableExtensions
title Campus Care - start
cd /d "%~dp0"

rem =====================================================================
rem  Campus Care one-click launcher
rem
rem    start.bat            local demo  -> PostgreSQL on this machine
rem    start.bat online     online/API  -> Supabase (reads backend\.env)
rem
rem  The front end needs nothing but Node. The API needs JDK 17+ and Maven;
rem  if they are missing the front end still runs (its screens use the mock
rem  data in src/data/mock.ts, so the demo works without the API).
rem =====================================================================

set "ROOT=%~dp0"
set "MODE=dev"
if /i "%~1"=="online" set "MODE=prod"
if /i "%~1"=="prod" set "MODE=prod"
if /i "%~1"=="--online" set "MODE=prod"

rem --- backend\.env (only place the Supabase / Gemini secrets live) -----
if exist "%ROOT%backend\.env" (
  for /f "usebackq eol=# tokens=1,* delims==" %%A in ("%ROOT%backend\.env") do (
    if not "%%~A"=="" set "%%~A=%%~B"
  )
)

echo.
echo  Campus Care
echo  -----------
if /i "%MODE%"=="prod" (
  echo  Database : Supabase  ^(profile: prod^)
) else (
  echo  Database : local PostgreSQL  ^(profile: dev^)
)
echo.

rem ======================= 1. local database ============================
if /i "%MODE%"=="dev" call :prepare_local_db

rem ======================= 2. Spring Boot API ===========================
set "SPRING_PROFILES_ACTIVE=%MODE%"
set "HAVE_API=1"
where java >nul 2>nul || set "HAVE_API="
where mvn  >nul 2>nul || set "HAVE_API="

if defined HAVE_API (
  echo  API      : starting on http://localhost:8080
  start "Campus Care API" /D "%ROOT%backend" cmd /k "mvn spring-boot:run"
) else (
  echo  API      : SKIPPED - "java" and/or "mvn" not found on PATH.
  echo             Install JDK 17+ and Maven 3.9+, then run start.bat again.
)

rem ======================= 3. React front end ===========================
where npm >nul 2>nul || (
  echo  [ERROR] Node.js/npm not found on PATH.
  echo          Install Node.js 20+ from https://nodejs.org, then run start.bat again.
  echo.
  pause
  exit /b 1
)

if not exist "%ROOT%node_modules" (
  echo  Front end: installing dependencies ^(first run only^)...
  call npm install
  if errorlevel 1 (
    echo.
    echo  [ERROR] npm install failed. Fix the message above and run start.bat again.
    pause
    exit /b 1
  )
)

echo  Front end: open http://localhost:3000 in your browser
echo.
echo  Close this window or press Ctrl+C to stop the front end.
echo.

call npm run dev

endlocal
exit /b 0

rem ---------------------------------------------------------------------
rem  Local PostgreSQL: create the "sacode" database and load the schema
rem  the first time. Never prompts and never blocks the demo - if psql is
rem  missing or the server is down, the script says so and carries on.
rem ---------------------------------------------------------------------
:prepare_local_db
where psql >nul 2>nul || (
  echo  [WARN] psql not on PATH - local database check skipped.
  echo         Install PostgreSQL 17 ^(https://www.postgresql.org/download/windows/^),
  echo         then run: psql -U postgres -f supabase\schema.sql
  echo.
  exit /b 0
)

if not defined LOCAL_DB_PASSWORD set "LOCAL_DB_PASSWORD=postgres"
if not defined LOCAL_DB_NAME set "LOCAL_DB_NAME=sacode"
set "PGUSER=postgres"
set "PGPASSWORD=%LOCAL_DB_PASSWORD%"

psql -h localhost -p 5432 -d postgres -tAc "select 1 from pg_database where datname='%LOCAL_DB_NAME%'" 2>nul | findstr /r "^1" >nul
if errorlevel 1 (
  echo  Database : creating "%LOCAL_DB_NAME%" ...
  psql -h localhost -p 5432 -d postgres -c "create database %LOCAL_DB_NAME%" >nul
  if errorlevel 1 (
    echo  [WARN] Could not create "%LOCAL_DB_NAME%". Is PostgreSQL running and is
    echo         the postgres password "postgres"? Set LOCAL_DB_PASSWORD otherwise.
    echo         The front end still starts; the API will report the database down.
    echo.
    exit /b 0
  )
)

psql -h localhost -p 5432 -d %LOCAL_DB_NAME% -tAc "select to_regclass('public.reports') is not null" 2>nul | findstr /i "true" >nul
if errorlevel 1 (
  echo  Database : loading supabase\schema.sql ...
  psql -h localhost -p 5432 -d %LOCAL_DB_NAME% -q -f "%ROOT%supabase\schema.sql" >nul
)

echo  Database : local PostgreSQL ready
echo.
exit /b 0
