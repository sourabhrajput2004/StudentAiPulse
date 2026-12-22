$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot

$projectPython = Join-Path $PSScriptRoot '.venv/Scripts/python.exe'
if (-not (Test-Path -LiteralPath $projectPython)) {
    throw 'Python environment is missing. Follow the installation steps in README.md first.'
}

if (-not (Test-Path -LiteralPath (Join-Path $PSScriptRoot 'dist/index.html'))) {
    npm.cmd run build
    if ($LASTEXITCODE -ne 0) {
        throw 'Frontend build failed. Check the output above.'
    }
}

Write-Host 'StudentPulse AI is starting at http://127.0.0.1:8000'
Write-Host 'Keep this terminal open. Press Ctrl+C to stop the app.'
& $projectPython -m uvicorn backend.main:app --host 127.0.0.1 --port 8000
