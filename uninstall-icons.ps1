<#
.SYNOPSIS
  Puts back the icons you had before install-icons.ps1.

.DESCRIPTION
  An icon you've changed yourself since then stays as it is. If plain folders were changed too, Windows asks for
  admin approval to put those back.

.PARAMETER Destination
  Where the icons are kept. For tests.

.PARAMETER SoftwarePath
  The registry key to write under. For tests.

.PARAMETER Folders
  Folder name in the set -> folder to change. For tests.
#>
[CmdletBinding()]
param([string]$Destination, [string]$SoftwarePath, [Collections.IDictionary]$Folders)

$ErrorActionPreference = 'Stop'
. (Join-Path $PSScriptRoot 'tools\common.ps1')
. (Join-Path $PSScriptRoot 'tools\icons.ps1')
if (-not $SoftwarePath) { $SoftwarePath = $LiveSoftwarePath }
if (-not $Destination) { $Destination = $IconFolder }
if (-not $Folders) { $Folders = Get-UserFolders }
$folder = [Environment]::ExpandEnvironmentVariables($Destination)

$backup = Join-Path $folder 'previous.json'
$saved = if (Test-Path -LiteralPath $backup) { Get-Content -LiteralPath $backup -Raw -Encoding UTF8 | ConvertFrom-Json }
# Drives that were there at install time but are unplugged now still need their setting removed.
$drives = @(Get-FixedDrives) + @($saved.PSObject.Properties.Name -match '^drive-' -replace '^drive-') | Select-Object -Unique
$places = @(Get-IconPlaces $SoftwarePath $Folders $drives)

Write-Step 'Putting your earlier icons back'
$bin = Get-BinPicture $places
foreach ($p in $places) {
  if (-not (Test-OurIcon (Get-Place $p).Value)) { continue }
  $was = $saved.($p.Id)
  if ($was) { Set-Place $p $was.Value $was.Type } else { Set-Place $p $null }
}
if (Test-OurIcon $bin.Shown) { Set-BinPicture $places $bin }

if ($SoftwarePath -eq $LiveSoftwarePath -and (Test-Path -LiteralPath "$env:ProgramData\$FolderName\previous.json")) {
  Write-Step 'Putting plain folders back. Windows will ask for approval.'
  $run = '-NoProfile -ExecutionPolicy Bypass -File "{0}" -Restore' -f (Join-Path $PSScriptRoot 'tools\plain-folders.ps1')
  try { Start-Process powershell -ArgumentList $run -Verb RunAs -WindowStyle Hidden -Wait }
  catch { Write-Warning 'Plain folders still have the new picture, because the approval was declined. Run this again to put them back.' }
}
Update-Icons $SoftwarePath $Folders

if (Test-Path -LiteralPath $folder) {
  Write-Step "Deleting $folder"
  foreach ($name in $SetNames) {
    $dir = Join-Path $folder $name
    if (Test-Path -LiteralPath $dir) { Remove-Item -LiteralPath $dir -Recurse -Force }
  }
  Remove-Item -LiteralPath $backup -Force -ErrorAction SilentlyContinue
  foreach ($dir in $folder, (Split-Path $folder)) {
    if ((Split-Path $dir -Leaf) -in 'icons', $FolderName -and -not (Get-ChildItem -LiteralPath $dir -Force)) { Remove-Item -LiteralPath $dir -Force }
  }
}
Write-Host ''
Write-Host 'Done.' -ForegroundColor Green
