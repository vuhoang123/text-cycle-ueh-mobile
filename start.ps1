param([switch]$Web, [switch]$Lan, [int]$Port = 8081, [string]$ApiUrl)
$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
$nodePath = (Get-Command node -ErrorAction SilentlyContinue).Source
if (!$nodePath) { $nodePath = Join-Path $PSScriptRoot '.tools/node/node.exe' }
$version = [version](& $nodePath -p 'process.versions.node')
if (!(($version.Major -eq 22 -and $version.Minor -ge 13) -or ($version.Major -eq 24 -and $version.Minor -ge 3) -or $version.Major -ge 26)) { throw 'Expo SDK 58 cần Node 22.13+, 24.3+ hoặc 26+. Dùng Node 24 LTS hoặc runtime tại .tools/node.' }
if ($ApiUrl) { $env:EXPO_PUBLIC_API_URL = $ApiUrl }
$env:EXPO_PUBLIC_USE_RN_FETCH = '1'
$expoArguments = @('node_modules/expo/bin/cli', 'start', '--port', $Port, '--host', $(if ($Lan) { 'lan' } else { 'localhost' }))
if ($Web) { $expoArguments += '--web' }
& $nodePath @expoArguments
exit $LASTEXITCODE
