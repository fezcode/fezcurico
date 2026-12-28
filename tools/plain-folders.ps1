<#
.SYNOPSIS
  Changes the picture of plain folders, for everyone who uses this PC. install-icons.ps1 and uninstall-icons.ps1 run this as admin.

.DESCRIPTION
  Windows has no setting for this per user account, only one for the whole PC. The icon is copied to
  %ProgramData%\fezcurico, where every account can read it. -Restore puts the earlier setting back.
#>
[CmdletBinding()]
param([string]$Icon, [switch]$Restore, [string]$Destination = "$env:ProgramData\fezcurico",
  [string]$Key = 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Explorer\Shell Icons')

$ErrorActionPreference = 'Stop'
. (Join-Path $PSScriptRoot 'common.ps1')
$backup = Join-Path $Destination 'previous.json'
$numbers = '3', '4'   # a closed and an open folder
function Get-Current($n) { if (Test-Path -LiteralPath $Key) { Get-RawValue $Key $n } }
$ours = "$(Get-Current '3')" -like "$Destination\*"

if ($Restore) {
  if ($ours) {
    $saved = if (Test-Path -LiteralPath $backup) { Get-Content -LiteralPath $backup -Raw -Encoding UTF8 | ConvertFrom-Json }
    foreach ($n in $numbers) {
      if ($saved.$n) { Set-Value $Key $n $saved.$n 'String' } else { Remove-ItemProperty -LiteralPath $Key -Name $n -ErrorAction SilentlyContinue }
    }
    $k = Get-Item -LiteralPath $Key
    if (-not $k.ValueCount -and -not $k.SubKeyCount) { Remove-Item -LiteralPath $Key }
  }
  Remove-Item -Path (Join-Path $Destination 'folder-*.ico'), $backup -Force -ErrorAction SilentlyContinue
  if ((Test-Path -LiteralPath $Destination) -and -not (Get-ChildItem -LiteralPath $Destination -Force)) { Remove-Item -LiteralPath $Destination }
  return
}

New-Item -ItemType Directory -Path $Destination -Force | Out-Null
if (-not $ours) { @{ '3' = "$(Get-Current '3')"; '4' = "$(Get-Current '4')" } | ConvertTo-Json | Set-Content -LiteralPath $backup -Encoding UTF8 }
# icons\Koi\ico\folder.ico -> folder-Koi.ico, so that Windows doesn't show another set's picture from its cache
$file = Join-Path $Destination "folder-$(Split-Path (Split-Path (Split-Path $Icon)) -Leaf).ico"
Copy-Item -LiteralPath $Icon -Destination $file -Force
if (-not (Test-Path -LiteralPath $Key)) { New-Item -Path $Key -Force | Out-Null }
foreach ($n in $numbers) { Set-Value $Key $n "$file,0" 'String' }
