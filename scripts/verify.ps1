param(
    [string]$VerusPath = $env:VERUS_PATH
)

$ErrorActionPreference = "Stop"

if (-not $VerusPath) {
    $verusCommand = Get-Command verus.exe -ErrorAction SilentlyContinue
    if ($verusCommand) {
        $VerusPath = $verusCommand.Source
    }
}

if (-not $VerusPath -or -not (Test-Path -LiteralPath $VerusPath)) {
    Write-Error "No se encontró Verus. Define VERUS_PATH con la ruta a verus.exe o añádelo a PATH."
    exit 1
}

$rustupBin = Join-Path $env:USERPROFILE ".cargo\bin"
if (Test-Path -LiteralPath $rustupBin) {
    $env:PATH = "$rustupBin;$env:PATH"
}

$proofFile = Join-Path $PSScriptRoot "..\proof\dependency.rs"
& $VerusPath $proofFile
exit $LASTEXITCODE
