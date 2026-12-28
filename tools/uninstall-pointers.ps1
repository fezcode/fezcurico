<#
.SYNOPSIS
  Removes the pointers install-pointers.cmd added and puts your earlier ones back.

.DESCRIPTION
  If you're using one of the packs, the pointers you had before come back. If you've since switched to something
  else, that stays. Then the packs are removed from Mouse Properties and %LOCALAPPDATA%\fezcurico is deleted.

.PARAMETER Destination
  Where the pointers are kept. For tests.

.PARAMETER RegistryPath
  The registry key to write. For tests.
#>
[CmdletBinding()]
param([string]$Destination, [string]$RegistryPath)

$ErrorActionPreference = 'Stop'
. (Join-Path $PSScriptRoot 'common.ps1')
if (-not $RegistryPath) { $RegistryPath = $LiveRegistryPath }
if (-not $Destination) { $Destination = "%LOCALAPPDATA%\$FolderName" }
$folder = [Environment]::ExpandEnvironmentVariables($Destination)
$oldFolder = Join-Path (Split-Path $folder) $OldFolderName   # from when the project was called fez-cursors

if (Test-OursActive $RegistryPath) {
  $backup = Join-Path $folder 'previous.json'
  if (-not (Test-Path -LiteralPath $backup)) { $backup = Join-Path $oldFolder 'previous.json' }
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
    if (Test-OurPath (Get-RawValue $schemes $name)) { Remove-ItemProperty -LiteralPath $schemes -Name $name }
  }
}

Write-Step "Deleting $folder"
Remove-PackFolder $folder
Remove-PackFolder $oldFolder
Write-Host ''
Write-Host 'Done.' -ForegroundColor Green
