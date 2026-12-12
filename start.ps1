param(
    [switch]$Server,
    [int]$Port = 8123
)

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$index = Join-Path $root 'index.html'

function Start-StaticServer {
    param([int]$ListenPort)

    $python = Get-Command python -ErrorAction SilentlyContinue
    if ($python) {
        Write-Host "LaravelQuest: http://127.0.0.1:$ListenPort" -ForegroundColor Yellow
        Write-Host 'Zatrzymanie: Ctrl+C' -ForegroundColor DarkGray
        & $python.Source -m http.server $ListenPort --directory $root
        return
    }

    $py = Get-Command py -ErrorAction SilentlyContinue
    if ($py) {
        Write-Host "LaravelQuest: http://127.0.0.1:$ListenPort" -ForegroundColor Yellow
        Write-Host 'Zatrzymanie: Ctrl+C' -ForegroundColor DarkGray
        & $py.Source -m http.server $ListenPort --directory $root
        return
    }

    $php = Get-Command php -ErrorAction SilentlyContinue
    if ($php) {
        Write-Host "LaravelQuest: http://127.0.0.1:$ListenPort" -ForegroundColor Yellow
        Write-Host 'Zatrzymanie: Ctrl+C' -ForegroundColor DarkGray
        & $php.Source -S "127.0.0.1:$ListenPort" -t $root
        return
    }

    Write-Host 'Nie znaleziono Pythona ani PHP. Otwieram index.html bezpośrednio.' -ForegroundColor DarkYellow
    Start-Process $index
}

if ($Server) {
    Start-StaticServer -ListenPort $Port
} else {
    if (-not (Test-Path $index)) {
        throw "Nie znaleziono pliku: $index"
    }
    Start-Process $index
    Write-Host 'LaravelQuest otwarty w domyślnej przeglądarce.' -ForegroundColor Yellow
    Write-Host 'Serwer lokalny: .\start.ps1 -Server' -ForegroundColor DarkGray
}
