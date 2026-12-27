# Runs install.ps1 and uninstall.ps1 against a throwaway registry key and folder.
# The real pointer settings are only read, to prove they didn't change.
$ErrorActionPreference = 'Stop'
$repo = Split-Path $PSScriptRoot
. (Join-Path $repo 'tools\common.ps1')

$id = "fez-cursors-test-$PID"
$root = "HKCU:\Software\$id"
$key = "$root\Cursors"
$dest = Join-Path ([IO.Path]::GetTempPath()) "$id\fez-cursors"
$script:failed = 0

function Check($what, $ok) {
  if ($ok) { Write-Host "  ok    $what" } else { Write-Host "  FAIL  $what" -ForegroundColor Red; $script:failed++ }
}
function Snapshot($path) {
  $k = Get-Item -LiteralPath $path
  ($k.GetValueNames() | Sort-Object | ForEach-Object { "$_|$($k.GetValueKind($_))|$($k.GetValue($_, $null, 'DoNotExpandEnvironmentNames'))" }) -join "`n"
}
function Install($opts) { & (Join-Path $repo 'install.ps1') -Destination $dest -RegistryPath $key @opts *> $null }
function Uninstall { & (Join-Path $repo 'uninstall.ps1') -Destination $dest -RegistryPath $key *> $null }

$liveBefore = Snapshot $LiveRegistryPath
try {
  # A user with a partly filled-in scheme of their own: mixed value types, and no Person or Pin.
  New-Item -Path "$key\Schemes" -Force | Out-Null
  Set-Value $key '' 'My "own" scheme' 'String'
  Set-Value $key 'Scheme Source' 2 'DWord'
  Set-Value $key 'CursorBaseSize' 48 'DWord'
  foreach ($n in $Pointers.Keys) { if ($n -notin 'Person', 'Pin') { Set-Value $key $n "D:\Posy's \u00e7ursors\$n.cur" 'String' } }
  Set-Value $key 'IBeam' '' 'ExpandString'
  Set-Value "$key\Schemes" 'Mine' 'a.cur,b.cur' 'String'
  $before = Snapshot $key; $schemesBefore = Snapshot "$key\Schemes"

  Write-Host 'Add without switching'
  Install @{ NoSwitch = $true }
  Check 'current pointers unchanged' ((Snapshot $key) -eq $before)
  Check 'four packs listed' (@($PackNames | Where-Object { Get-RawValue "$key\Schemes" $_ }).Count -eq 4)

  Write-Host 'Switch to Koi, then to Shard'
  Install @{ Pack = 'Koi' }
  Install @{ Pack = 'Shard' }
  Check 'scheme name' ((Get-RawValue $key '') -eq 'Shard')
  Check 'all 17 pointers set to files that exist' (@($Pointers.Keys | Where-Object { $v = Get-RawValue $key $_; $v -like '*\Shard\*' -and (Test-Path -LiteralPath $v) }).Count -eq 17)
  Check 'pointer size kept' ((Get-RawValue $key 'CursorBaseSize') -eq 48)
  $list = (Get-RawValue "$key\Schemes" 'Shard') -split ','
  Check 'scheme list matches the applied pointers, in order' (($list -join '|') -eq ((@($Pointers.Keys) | ForEach-Object { Get-RawValue $key $_ }) -join '|'))

  Write-Host 'Uninstall'
  Uninstall
  Check 'earlier pointers back exactly' ((Snapshot $key) -eq $before)
  Check 'own schemes untouched' ((Snapshot "$key\Schemes") -eq $schemesBefore)
  Check 'files deleted' (-not (Test-Path -LiteralPath $dest))

  Write-Host 'Uninstall after moving to another scheme'
  Install @{ Pack = 'Pinwheel' }
  foreach ($n in $Pointers.Keys) { Set-Value $key $n "C:\other\$n.cur" 'String' }
  $other = Snapshot $key
  Uninstall
  Check 'the other scheme stays' ((Snapshot $key) -eq $other)

  Write-Host 'Uninstall with the backup missing'
  Install @{ Pack = 'Dewdrop' }
  Remove-Item -LiteralPath (Join-Path $dest 'previous.json')
  Uninstall
  Check 'Windows default arrow' ((Get-RawValue $key 'Arrow') -like '*\aero_arrow.cur')
  Check 'Windows default person' ((Get-RawValue $key 'Person') -like '*\aero_person.cur')

  Write-Host 'Uninstall for an account that never set any pointers'
  Remove-Item -LiteralPath $key -Recurse -Force
  New-Item -Path "$key\Schemes" -Force | Out-Null
  $before = Snapshot $key
  Install @{ Pack = 'Koi' }
  Uninstall
  Check 'nothing left behind' ((Snapshot $key) -eq $before)

  Write-Host 'Your real settings'
  Check 'not touched by these tests' ((Snapshot $LiveRegistryPath) -eq $liveBefore)
} finally {
  Remove-Item -LiteralPath $root -Recurse -Force -ErrorAction SilentlyContinue
  Remove-Item -LiteralPath (Split-Path $dest) -Recurse -Force -ErrorAction SilentlyContinue
}
if ($script:failed) { Write-Host "$script:failed failed" -ForegroundColor Red; exit 1 }
Write-Host 'All passed' -ForegroundColor Green
