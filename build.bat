@echo off
setlocal EnableExtensions DisableDelayedExpansion

if /i "%~1"=="--help" goto usage
if not "%~2"=="" goto invalid
if not "%~1"=="" if /i not "%~1"=="--build-only" goto invalid

pushd "%~dp0" || exit /b 1
set "COMPOSE_FILE_BASE=hosting\docker\docker-compose.yaml"
set "BUILD_DIR=%TEMP%\echomini-build-%RANDOM%-%RANDOM%"

set "DOCKER_OS="
for /f %%I in ('docker info --format "{{.OSType}}"') do set "DOCKER_OS=%%I"
if /i not "%DOCKER_OS%"=="linux" (
  echo Abre Docker Desktop en modo de contenedores Linux. 1>&2
  goto failed
)
docker compose version >nul || goto failed

echo [1/3] Descargando origin/main...
git fetch origin refs/heads/main:refs/remotes/origin/main || goto failed
set "REVISION="
for /f %%I in ('git rev-parse --verify refs/remotes/origin/main') do set "REVISION=%%I"
if not defined REVISION goto failed

mkdir "%BUILD_DIR%" || goto failed
set "SOURCE_TAR=%BUILD_DIR%\source.tar"
set "OVERRIDE_FILE=%BUILD_DIR%\compose.yaml"
git archive --format=tar --output="%SOURCE_TAR%" "%REVISION%" || goto failed

set "SERVER_IMAGE=echomini/server:%REVISION%"
set "WEB_IMAGE=echomini/web:%REVISION%"
(
  echo services:
  echo   server:
  echo     image: %SERVER_IMAGE%
  echo     pull_policy: never
  echo   web:
  echo     image: %WEB_IMAGE%
  echo     pull_policy: never
) > "%OVERRIDE_FILE%" || goto failed
docker compose -f "%COMPOSE_FILE_BASE%" -f "%OVERRIDE_FILE%" config --quiet || goto failed

echo [2/3] Compilando las imagenes de %REVISION%...
docker build --tag "%SERVER_IMAGE%" --file apps/server/Dockerfile - < "%SOURCE_TAR%" || goto failed
docker build --tag "%WEB_IMAGE%" --file apps/web/Dockerfile - < "%SOURCE_TAR%" || goto failed

if /i "%~1"=="--build-only" (
  echo Imagenes compiladas. Se omitio la actualizacion de los contenedores.
  goto success
)

echo [3/3] Actualizando el servidor y la app web...
docker compose -f "%COMPOSE_FILE_BASE%" -f "%OVERRIDE_FILE%" up --detach --no-build --wait --wait-timeout 120 server web || goto failed
docker compose -f "%COMPOSE_FILE_BASE%" -f "%OVERRIDE_FILE%" ps server web || goto failed
echo App web disponible en http://localhost:4000

:success
set "RESULT=0"
goto cleanup

:failed
echo Error al compilar o actualizar EchoMini. Revisa el mensaje anterior. 1>&2
set "RESULT=1"

:cleanup
if defined SOURCE_TAR if exist "%SOURCE_TAR%" del /q "%SOURCE_TAR%"
if defined OVERRIDE_FILE if exist "%OVERRIDE_FILE%" del /q "%OVERRIDE_FILE%"
if defined SOURCE_TAR rmdir "%BUILD_DIR%" 2>nul
popd
exit /b %RESULT%

:invalid
echo Argumento no reconocido. 1>&2
echo Uso: build.bat [--build-only] 1>&2
exit /b 2

:usage
echo Uso: build.bat [--build-only]
echo Compila origin/main y actualiza los contenedores server y web.
echo --build-only compila las imagenes sin actualizar los contenedores.
exit /b 0
