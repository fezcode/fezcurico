<#
.SYNOPSIS
  Removes the pointers install.ps1 added and puts your earlier ones back.

.DESCRIPTION
  If you're using one of the packs, the pointers you had before come back. If you've since switched to something
  else, that stays. Then the packs are removed from Mouse Properties and %LOCALAPPDATA%\fez-cursors is deleted.

.PARAMETER Destination
  Where the pointers are kept. For tests.

.PARAMETER RegistryPath
  The registry key to write. For tests.
#>
[CmdletBinding()]
param([string]$Destination, [string]$RegistryPath)

$ErrorActionPreference = 'Stop'
. (Join-Path $PSScriptRoot 'tools\common.ps1')
if (-not $RegistryPath) { $RegistryPath = $LiveRegistryPath }
if (-not $Destination) { $Destination = "%LOCALAPPDATA%\$FolderName" }
$folder = [Environment]::ExpandEnvironmentVariables($Destination)

if (Test-OursActive $RegistryPath) {
  $backup = Join-Path $folder 'previous.json'
  # Remove-ItemProperty can't delete a key's default value (the scheme name), so use .NET for all of them.
  $key = (Get-Item -LiteralPath $RegistryPath).OpenSubKey('', $true)
  foreach ($name in @('', 'Scheme Source') + @($Pointers.Keys)) { $key.DeleteValue($name, $false) }
  $key.Close()
  if (Test-Path -LiteralPath $backup) {
    Write-Step 'Putting your earlier pointers back'
    # Windows PowerShell 5.1 hands the whole array over as one object, so unroll it first.
    $saved = Get-Content -LiteralPath $backup -Raw -Encoding UTF8 | ConvertFrom-Json
    foreach ($v in $saved) { Set-Value $RegistryPath $v.Name $v.Value $v.Type }
  } else {
    Write-Step 'Switching to the Windows default pointers'
    $system = 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Control Panel\Cursors\Schemes'
    $files = "$(Get-RawValue $system 'Windows Aero')" -split ','   # what Mouse Properties shows as Windows Default
    $i = 0
    foreach ($name in $Pointers.Keys) { Set-Value $RegistryPath $name "$($files[$i])" 'ExpandString'; $i++ }
    Set-Value $RegistryPath '' 'Windows Default' 'String'
    Set-Value $RegistryPath 'Scheme Source' 2 'DWord'   # 2: a scheme that comes with Windows
  }
  Update-Pointers $RegistryPath
}

Write-Step 'Removing the packs from Mouse Properties'
$schemes = "$RegistryPath\Schemes"
if (Test-Path -LiteralPath $schemes) {
  foreach ($name in $PackNames) {
    if ("$(Get-RawValue $schemes $name)" -like "*\$FolderName\*") { Remove-ItemProperty -LiteralPath $schemes -Name $name }
  }
}

if (Test-Path -LiteralPath $folder) {
  Write-Step "Deleting $folder"
  foreach ($name in $PackNames) {
    $dir = Join-Path $folder $name
    if (Test-Path -LiteralPath $dir) { Remove-Item -LiteralPath $dir -Recurse -Force }
  }
  Remove-Item -LiteralPath (Join-Path $folder 'previous.json') -Force -ErrorAction SilentlyContinue
  if (-not (Get-ChildItem -LiteralPath $folder -Force)) { Remove-Item -LiteralPath $folder -Force }
}
Write-Host ''
Write-Host 'Done.' -ForegroundColor Green
