<#
.SYNOPSIS
Installs dependencies when needed and starts the local application.
.EXAMPLE
.\start.ps1
.EXAMPLE
.\start.ps1 -Port 5180 -Install
#>
[CmdletBinding()]
param(
    [ValidateRange(1, 65535)]
    [int]$Port = 5173,
    [switch]$Install
)

$ErrorActionPreference = 'Stop'

if (-not (Get-Command node -ErrorAction SilentlyContinue) -or
    -not (Get-Command npm.cmd -ErrorAction SilentlyContinue)) {
    throw 'Node.js and npm are required. Install Node.js, then run this script again.'
}

Push-Location -LiteralPath $PSScriptRoot
try {
    $dependencyMarker = Join-Path $PSScriptRoot 'node_modules/.package-lock.json'
    $needsInstall = $Install -or -not (Test-Path -LiteralPath $dependencyMarker)
    if (-not $needsInstall) {
        $installedAt = (Get-Item -LiteralPath $dependencyMarker).LastWriteTimeUtc
        foreach ($manifest in @('package.json', 'package-lock.json')) {
            if ((Test-Path -LiteralPath $manifest) -and
                (Get-Item -LiteralPath $manifest).LastWriteTimeUtc -gt $installedAt) {
                $needsInstall = $true
            }
        }
    }

    if ($needsInstall) {
        Write-Host 'Installing project dependencies...'
        & npm.cmd install
        if ($LASTEXITCODE -ne 0) { throw 'Dependency installation failed. The app was not started.' }
    }

    Write-Host 'Starting the app. Open the local URL printed by Vite. Press Ctrl+C to stop.'
    & npm.cmd run dev -- --host 127.0.0.1 --port $Port
    if ($LASTEXITCODE -ne 0) { throw "The development server exited with code $LASTEXITCODE." }
}
finally {
    Pop-Location
}
