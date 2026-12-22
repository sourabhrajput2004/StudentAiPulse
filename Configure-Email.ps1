$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot

Write-Host 'Configure StudentPulse recovery email'
Write-Host 'Credentials will be encrypted for your Windows account and stored in data/mail-settings.json.'
$providerChoice = Read-Host 'Sender service: Gmail or Custom (Enter for Gmail)'
$senderAddress = (Read-Host 'Sender email address').Trim()
if ($senderAddress -notmatch '^[^\s@]+@[^\s@]+\.[^\s@]+$') {
    throw 'Enter a valid sender email address.'
}

$smtpSettings = @{
    SMTP_FROM = $senderAddress
    SMTP_USERNAME = $senderAddress
    SMTP_HOST = 'smtp.gmail.com'
    SMTP_PORT = '587'
    SMTP_SECURITY = 'starttls'
    PUBLIC_APP_URL = 'http://127.0.0.1:8000'
}

if ($providerChoice -and $providerChoice -ne 'Gmail') {
    $smtpSettings.SMTP_HOST = Read-Host 'SMTP server hostname'
    $smtpSettings.SMTP_PORT = Read-Host 'SMTP port'
    $smtpSettings.SMTP_SECURITY = Read-Host 'TLS mode: starttls or ssl'
    $smtpSettings.SMTP_USERNAME = Read-Host 'SMTP username'
}

$appUrl = Read-Host 'Application URL (Enter for http://127.0.0.1:8000)'
if ($appUrl) { $smtpSettings.PUBLIC_APP_URL = $appUrl.TrimEnd('/') }

$senderSecret = Read-Host 'Sender App Password (masked input)' -AsSecureString
if ($senderSecret.Length -eq 0) { throw 'A sender App Password is required.' }
$smtpSettings.SMTP_PASSWORD_DPAPI = ConvertFrom-SecureString -SecureString $senderSecret
$senderSecret.Dispose()

$dataDirectory = Join-Path $PSScriptRoot 'data'
New-Item -ItemType Directory -Path $dataDirectory -Force | Out-Null
$temporaryConfig = Join-Path $dataDirectory ('mail-setup-' + [guid]::NewGuid().ToString('N') + '.json')
$destination = Join-Path $dataDirectory 'mail-settings.json'
try {
    $smtpSettings | ConvertTo-Json | Set-Content -LiteralPath $temporaryConfig -Encoding UTF8
    & (Join-Path $PSScriptRoot '.venv/Scripts/python.exe') -m backend.recovery_mail --check-config $temporaryConfig
    if ($LASTEXITCODE -ne 0) { throw 'Setup could not verify the email account. Settings were not applied.' }
    Move-Item -LiteralPath $temporaryConfig -Destination $destination -Force
    Write-Host 'Email delivery is configured. Request a new password reset in the app.'
} finally {
    if (Test-Path -LiteralPath $temporaryConfig) { Remove-Item -LiteralPath $temporaryConfig }
}
