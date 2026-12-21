# Levanta todo el proyecto desde cero. Se puede ejecutar varias veces.
$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot

function Invoke-Paso([string]$Mensaje, [scriptblock]$Accion) {
    Write-Host "==> $Mensaje" -ForegroundColor Cyan
    & $Accion
    if ($LASTEXITCODE -ne 0) { throw "Falló el paso: $Mensaje" }
}

Invoke-Paso 'Comprobando que Docker esté en marcha' { docker info --format '{{.ServerVersion}}' }

foreach ($carpeta in '.', 'Back-Encuestas') {
    if (-not (Test-Path "$carpeta\.env")) {
        Copy-Item "$carpeta\.env.example" "$carpeta\.env"
        Write-Host "==> Creado $carpeta\.env"
    }
}

# --wait espera a que la base de datos esté "healthy"
Invoke-Paso 'Levantando contenedores' { docker compose up -d --build --wait }
Invoke-Paso 'Instalando dependencias del back' { docker compose exec -T backend composer install --no-interaction --no-progress }

if (-not (Select-String -Path 'Back-Encuestas\.env' -Pattern '^APP_KEY=base64:' -Quiet)) {
    Invoke-Paso 'Generando la clave de la aplicación' { docker compose exec -T backend php artisan key:generate }
    # El servidor conserva el .env que leyó al arrancar: hay que reiniciarlo
    Invoke-Paso 'Reiniciando el back' { docker compose restart backend }
}

Invoke-Paso 'Creando tablas y datos iniciales' { docker compose exec -T backend php artisan migrate --seed --force }
Invoke-Paso 'Instalando dependencias del front' { npm --prefix Front-Encuestas install }

Write-Host ''
Write-Host 'Listo. API: http://localhost:8000  |  Front: npm --prefix Front-Encuestas run dev' -ForegroundColor Green
