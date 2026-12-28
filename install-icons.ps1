<#
.SYNOPSIS
  Puts one of the icon sets on This PC, the Recycle Bin, your drives and your own folders.

.DESCRIPTION
  1. Copies the icons to %LOCALAPPDATA%\fezcurico\icons, so this folder can be deleted afterwards.
  2. Saves the icons you have now. uninstall-icons.ps1 puts them back.
  3. Sets the icons of This PC, Network, your user folder, the Recycle Bin, fixed drives, and Documents, Downloads,
     Pictures, Music and Videos. Only your own user account changes. No admin rights needed.

  Plain folders are the exception: Windows only lets their picture be changed for the whole PC. That is a separate step
  (-AllFolders) that asks for admin approval.

.PARAMETER Set
  Pinwheel, Dewdrop, Koi or Shard. Leave it out to choose from a menu.

.PARAMETER AllFolders
  Also change the picture of plain folders, for everyone who uses this PC. Needs admin approval.

.PARAMETER Destination
  Where the icons are kept. For tests.

.PARAMETER SoftwarePath
  The registry key to write under. For tests.

.PARAMETER Folders
  Folder name in the set -> folder to change. For tests.

.EXAMPLE
  powershell -ExecutionPolicy Bypass -File .\install-icons.ps1 -Set Koi
#>
[CmdletBinding()]
param(
  [ValidateSet('Pinwheel', 'Dewdrop', 'Koi', 'Shard')][string]$Set,
  [switch]$AllFolders,
  [string]$Destination,
  [string]$SoftwarePath,
  [Collections.IDictionary]$Folders
)

$ErrorActionPreference = 'Stop'
. (Join-Path $PSScriptRoot 'tools\common.ps1')
. (Join-Path $PSScriptRoot 'tools\icons.ps1')
if (-not $SoftwarePath) { $SoftwarePath = $LiveSoftwarePath }
if (-not $Destination) { $Destination = $IconFolder }
if (-not $Folders) { $Folders = Get-UserFolders }
$folder = [Environment]::ExpandEnvironmentVariables($Destination)
$places = @(Get-IconPlaces $SoftwarePath $Folders (Get-FixedDrives))

if (-not $Set) {
  Write-Host 'Which icons do you want?'
  for ($i = 0; $i -lt $SetNames.Count; $i++) { Write-Host "  $($i + 1). $($SetNames[$i])" }
  while (-not $Set) {
    $answer = "$(Read-Host 'Number, or Enter to cancel')".Trim()
    if (-not $answer) { Write-Host 'Nothing changed.'; exit 0 }
    if ($answer -match '^[1-4]$') { $Set = $SetNames[[int]$answer - 1] } else { Write-Host 'Type a number from 1 to 4.' }
  }
  Write-Host ''
  Write-Host 'Change plain folders too? That needs admin approval and changes them for everyone who uses this PC.'
  $AllFolders = "$(Read-Host 'y or n')".Trim() -match '^y'
}

foreach ($name in @($places.Icon) + 'folder' | Select-Object -Unique) {
  if (-not (Test-Path -LiteralPath (Join-Path $PSScriptRoot "icons\$Set\ico\$name.ico"))) {
    Write-Host "error: icons\$Set\ico\$name.ico is missing. Download the whole repository, or run 'npm install' and 'npm run build'." -ForegroundColor Red
    exit 1
  }
}

Write-Step "Copying the icons to $folder"
$target = Join-Path $folder $Set
New-Item -ItemType Directory -Path $target -Force | Out-Null
Copy-Item -Path (Join-Path $PSScriptRoot "icons\$Set\ico\*.ico") -Destination $target -Force

# Remember what each place shows now, unless it already shows one of ours.
$backup = Join-Path $folder 'previous.json'
$saved = @{}
if (Test-Path -LiteralPath $backup) {
  (Get-Content -LiteralPath $backup -Raw -Encoding UTF8 | ConvertFrom-Json).PSObject.Properties | ForEach-Object { $saved[$_.Name] = $_.Value }
}
foreach ($p in $places) {
  $now = Get-Place $p
  if (-not (Test-OurIcon $now.Value)) { $saved[$p.Id] = $now }
}
$saved | ConvertTo-Json | Set-Content -LiteralPath $backup -Encoding UTF8

Write-Step "Setting the $Set icons"
$bin = Get-BinPicture $places
foreach ($p in $places) { Set-Place $p "$Destination\$Set\$($p.Icon).ico,0" 'ExpandString' }
Set-BinPicture $places $bin

if ($AllFolders) {
  Write-Step 'Changing plain folders. Windows will ask for approval.'
  $run = '-NoProfile -ExecutionPolicy Bypass -File "{0}" -Icon "{1}"' -f (Join-Path $PSScriptRoot 'tools\plain-folders.ps1'), (Join-Path $PSScriptRoot "icons\$Set\ico\folder.ico")
  try {
    $done = Start-Process powershell -ArgumentList $run -Verb RunAs -WindowStyle Hidden -Wait -PassThru
    if ($done.ExitCode) { Write-Warning 'Plain folders could not be changed. The other icons are in place.' }
  } catch { Write-Warning 'Plain folders were left alone, because the approval was declined. The other icons are in place.' }
}
Update-Icons $SoftwarePath $Folders

Write-Host ''
Write-Host "Done. You're using the $Set icons." -ForegroundColor Green
Write-Host 'If some icons still look the old way, sign out and back in.'
