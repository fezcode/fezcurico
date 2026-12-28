<#
.SYNOPSIS
  Installs the ten packs of animated mouse pointers and switches to one of them.

.DESCRIPTION
  1. Copies the pointers to %LOCALAPPDATA%\fezcurico, so this folder can be deleted afterwards.
  2. Adds all ten packs to the list in Mouse Properties > Pointers.
  3. Saves the pointers you use now, then switches to the pack you choose. uninstall.ps1 puts yours back.

  Only your own user account changes. No admin rights needed. Run it again any time to switch packs.

.PARAMETER Pack
  Shard, Pinwheel, Koi, Dewdrop, Mochi, Liftoff, Runestone, Clockwork, Aurora or Arcade.
  Leave it out to choose from a menu.

.PARAMETER NoSwitch
  Add the packs to Mouse Properties but keep the current pointers.

.PARAMETER Destination
  Where the pointers are kept. For tests.

.PARAMETER RegistryPath
  The registry key to write. For tests.

.EXAMPLE
  powershell -ExecutionPolicy Bypass -File .\install.ps1 -Pack Koi
#>
[CmdletBinding()]
param(
  [ValidateSet('Shard', 'Pinwheel', 'Koi', 'Dewdrop', 'Mochi', 'Liftoff', 'Runestone', 'Clockwork', 'Aurora', 'Arcade')][string]$Pack,
  [switch]$NoSwitch,
  [string]$Destination,
  [string]$RegistryPath
)

$ErrorActionPreference = 'Stop'
. (Join-Path $PSScriptRoot 'tools\common.ps1')
if (-not $RegistryPath) { $RegistryPath = $LiveRegistryPath }
# Kept as a %VARIABLE% in the registry, like Windows' own schemes.
if (-not $Destination) { $Destination = "%LOCALAPPDATA%\$FolderName" }
$folder = [Environment]::ExpandEnvironmentVariables($Destination)
$oldFolder = Join-Path (Split-Path $folder) $OldFolderName

foreach ($name in $PackNames) {
  foreach ($file in $Pointers.Values) {
    if (-not (Test-Path -LiteralPath (Join-Path $PSScriptRoot "packs\$name\$file.ani"))) {
      Write-Host "error: packs\$name\$file.ani is missing. Download the whole repository, or run 'npm install' and 'npm run build'." -ForegroundColor Red
      exit 1
    }
  }
}

if (-not $Pack -and -not $NoSwitch) {
  Write-Host 'Which pointers do you want?'
  for ($i = 0; $i -lt $PackNames.Count; $i++) { Write-Host "  $("$($i + 1)".PadLeft(2)). $($PackNames[$i])" }
  Write-Host '  Enter: add all of them, keep my current pointers'
  while ($true) {
    $answer = "$(Read-Host 'Number')".Trim()
    if (-not $answer) { $NoSwitch = $true; break }
    if ($answer -match '^\d{1,2}$' -and [int]$answer -in 1..$PackNames.Count) { $Pack = $PackNames[[int]$answer - 1]; break }
    Write-Host "Type a number from 1 to $($PackNames.Count), or press Enter."
  }
}

Write-Step "Copying the pointers to $folder"
foreach ($name in $PackNames) {
  $target = Join-Path $folder $name
  New-Item -ItemType Directory -Path $target -Force | Out-Null
  Copy-Item -Path (Join-Path $PSScriptRoot "packs\$name\*.ani") -Destination $target -Force
}

Write-Step 'Adding the packs to Mouse Properties'
$schemes = "$RegistryPath\Schemes"
if (-not (Test-Path -LiteralPath $schemes)) { New-Item -Path $schemes -Force | Out-Null }
foreach ($name in $PackNames) {
  $list = ($Pointers.Values | ForEach-Object { "$Destination\$name\$_.ani" }) -join ','
  Set-Value $schemes $name $list 'ExpandString'
}

# An install from when the project was called fez-cursors: keep its backup and the pointers in use, drop its files.
if (Test-Path -LiteralPath $oldFolder) {
  Write-Step "Moving the earlier install out of $oldFolder"
  $oldBackup = Join-Path $oldFolder 'previous.json'
  $backup = Join-Path $folder 'previous.json'
  if ((Test-Path -LiteralPath $oldBackup) -and -not (Test-Path -LiteralPath $backup)) { Copy-Item -LiteralPath $oldBackup -Destination $backup }
  foreach ($name in $Pointers.Keys) {
    $value = "$(Get-RawValue $RegistryPath $name)"
    if ($value -like "*\$OldFolderName\*") { Set-Value $RegistryPath $name $value.Replace("\$OldFolderName\", "\$FolderName\") 'ExpandString' }
  }
  Update-Pointers $RegistryPath
  Remove-PackFolder $oldFolder
}

if ($Pack -and -not $NoSwitch) {
  if (-not (Test-OursActive $RegistryPath)) {
    $key = Get-Item -LiteralPath $RegistryPath
    $saved = foreach ($name in @('', 'Scheme Source') + @($Pointers.Keys)) {
      $value = Get-RawValue $RegistryPath $name
      if ($null -ne $value) { [pscustomobject]@{ Name = $name; Value = $value; Type = "$($key.GetValueKind($name))" } }
    }
    ConvertTo-Json @($saved) | Set-Content -LiteralPath (Join-Path $folder 'previous.json') -Encoding UTF8
  }
  Write-Step "Switching to $Pack"
  foreach ($p in $Pointers.GetEnumerator()) { Set-Value $RegistryPath $p.Key "$Destination\$Pack\$($p.Value).ani" 'ExpandString' }
  Set-Value $RegistryPath '' $Pack 'String'
  Set-Value $RegistryPath 'Scheme Source' 1 'DWord'   # 1: a scheme from the user's own list
  Update-Pointers $RegistryPath
}

Write-Host ''
if ($Pack -and -not $NoSwitch) { Write-Host "Done. You're using $Pack." -ForegroundColor Green }
else { Write-Host 'Done. Your pointers are unchanged.' -ForegroundColor Green }
Write-Host 'To switch later, run this again, or pick a pack in Settings > Bluetooth & devices > Mouse > Additional mouse settings > Pointers.'
