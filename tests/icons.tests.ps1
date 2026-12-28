# 1. Has Windows itself load every .ico at every size, and checks the PNG and SVG files.
# 2. Runs install-icons.ps1 and uninstall-icons.ps1 against a throwaway registry key and folders.
# Your real icon settings are only read, to prove they didn't change.
$ErrorActionPreference = 'Stop'
$repo = Split-Path $PSScriptRoot
. (Join-Path $repo 'tools\common.ps1')
. (Join-Path $repo 'tools\icons.ps1')
Add-Type -AssemblyName System.Drawing
Add-Type -Namespace IconCheck -Name Native -MemberDefinition @'
[DllImport("user32", CharSet = CharSet.Unicode)] public static extern IntPtr LoadImageW(IntPtr i, string n, uint t, int w, int h, uint f);
[DllImport("user32")] public static extern bool DestroyIcon(IntPtr h);
[StructLayout(LayoutKind.Sequential, CharSet = CharSet.Unicode)] public struct Info { public IntPtr icon; public int index; public uint attributes; [MarshalAs(UnmanagedType.ByValTStr, SizeConst = 260)] public string name; [MarshalAs(UnmanagedType.ByValTStr, SizeConst = 80)] public string type; }
[DllImport("shell32", CharSet = CharSet.Unicode)] public static extern IntPtr SHGetFileInfoW(string path, uint a, ref Info f, int size, uint flags);
'@
$script:failed = 0
function Check($what, $ok) { if ($ok) { Write-Host "  ok    $what" } else { Write-Host "  FAIL  $what" -ForegroundColor Red; $script:failed++ } }

$names = 'folder', 'documents', 'downloads', 'pictures', 'music', 'videos', 'this-pc', 'drive', 'recycle-bin-empty', 'recycle-bin-full', 'network', 'user-files'
function Test-Drawn($bmp) {   # corners clear, middle drawn
  $n = $bmp.Width - 1
  $bmp.GetPixel(0, 0).A -lt 40 -and $bmp.GetPixel($n, 0).A -lt 40 -and $bmp.GetPixel(0, $n).A -lt 40 -and $bmp.GetPixel([int]($n / 2), [int]($n * .7)).A -gt 200
}
foreach ($s in $SetNames) {
  Write-Host "$s files"
  $ico = @(); $png = @(); $svg = @()
  foreach ($n in $names) {
    foreach ($z in 16, 20, 24, 32, 40, 48, 64, 96, 128, 256) {
      $h = [IconCheck.Native]::LoadImageW([IntPtr]::Zero, (Join-Path $repo "icons\$s\ico\$n.ico"), 1, $z, $z, 0x10)
      if ($h -eq [IntPtr]::Zero) { $ico += "$n $z"; continue }
      $b = [Drawing.Icon]::FromHandle($h).ToBitmap()
      if ($b.Width -ne $z -or -not (Test-Drawn $b)) { $ico += "$n $z" }
      $b.Dispose(); [void][IconCheck.Native]::DestroyIcon($h)
    }
    foreach ($z in 32, 64, 128, 256, 512) {
      $b = New-Object Drawing.Bitmap (Join-Path $repo "icons\$s\png\$z\$n.png")
      if ($b.Width -ne $z -or $b.Height -ne $z -or -not (Test-Drawn $b)) { $png += "$n $z" }
      $b.Dispose()
    }
    $x = [xml](Get-Content -LiteralPath (Join-Path $repo "icons\$s\svg\$n.svg") -Raw)
    $ids = @($x.SelectNodes('//*[@id]') | ForEach-Object id)
    $used = [regex]::Matches($x.OuterXml, 'url\(#(\w+)\)') | ForEach-Object { $_.Groups[1].Value } | Select-Object -Unique
    if (-not $x.svg.viewBox -or $x.OuterXml -match 'NaN|undefined|Infinity' -or @($used | Where-Object { $_ -notin $ids })) { $svg += $n }
  }
  Check "12 .ico files load at 10 sizes $ico" (-not $ico)
  Check "12 .png files at 5 sizes $png" (-not $png)
  Check "12 .svg files are complete $svg" (-not $svg)
}

$id = "fezcurico-icons-test-$PID"
$soft = "HKCU:\Software\$id"
$temp = Join-Path ([IO.Path]::GetTempPath()) $id
$dest = "$temp\fezcurico\icons"
$clsid = "$soft\Microsoft\Windows\CurrentVersion\Explorer\CLSID"
$binKey = "$clsid\{645FF040-5081-101B-9F08-00AA002F954E}\DefaultIcon"
$folders = [ordered]@{ documents = "$temp\Belgeler $([char]0x15F)"; downloads = "$temp\Downloads"; music = "$temp\No ini yet" }

function Snapshot($path) {   # every key and value below a path
  if (-not (Test-Path -LiteralPath $path)) { return '' }
  $keys = @(Get-Item -LiteralPath $path) + @(Get-ChildItem -LiteralPath $path -Recurse)
  ($keys | ForEach-Object { $k = $_; $k.Name; $k.GetValueNames() | Sort-Object | ForEach-Object { "  $_|$($k.GetValueKind($_))|$($k.GetValue($_, $null, 'DoNotExpandEnvironmentNames'))" } }) -join "`n"
}
function FolderState { ($folders.Values | ForEach-Object { "$_|$((Get-Item -LiteralPath $_).Attributes)"; Get-ChildItem -LiteralPath $_ -Force | ForEach-Object { "$($_.Name)|$($_.Attributes)|$([Convert]::ToBase64String([IO.File]::ReadAllBytes($_.FullName)))" } }) -join "`n" }
function Install($set) { & (Join-Path $repo 'tools\install-icons.ps1') -Set $set -Destination $dest -SoftwarePath $soft -Folders $folders *> $null }
function Uninstall { & (Join-Path $repo 'tools\uninstall-icons.ps1') -Destination $dest -SoftwarePath $soft -Folders $folders *> $null }
function Live {
  (Snapshot "$LiveSoftwarePath\Microsoft\Windows\CurrentVersion\Explorer\CLSID") + (Snapshot "$LiveSoftwarePath\Classes\Applications\Explorer.exe") +
  (Snapshot 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Explorer\Shell Icons') +
  ((Get-UserFolders).Values | ForEach-Object { $i = Join-Path $_ 'desktop.ini'; if (Test-Path -LiteralPath $i) { [Convert]::ToBase64String([IO.File]::ReadAllBytes($i)) } })
}
$liveBefore = Live
try {
  # An account with a changed This PC icon, the usual Recycle Bin (full just now), and two folders with a desktop.ini.
  New-Item -Path $binKey, "$clsid\{20D04FE0-3AEA-1069-A2D8-08002B30309D}\DefaultIcon", "$soft\Classes\Applications" -Force | Out-Null
  Set-Value "$clsid\{20D04FE0-3AEA-1069-A2D8-08002B30309D}\DefaultIcon" '' 'C:\my own.ico,0' 'String'
  Set-Value $binKey 'empty' '%SystemRoot%\System32\imageres.dll,-55' 'ExpandString'
  Set-Value $binKey 'full' '%SystemRoot%\System32\imageres.dll,-54' 'ExpandString'
  Set-Value $binKey '' '%SystemRoot%\System32\imageres.dll,-54' 'ExpandString'
  New-Item -ItemType Directory -Path @($folders.Values) -Force | Out-Null
  $ini = "`r`n[.ShellClassInfo]`r`nLocalizedResourceName=@%SystemRoot%\system32\shell32.dll,-21770`r`nIconResource=%SystemRoot%\system32\imageres.dll,-112`r`nIconFile=%SystemRoot%\system32\shell32.dll`r`nIconIndex=-235`r`n"
  [IO.File]::WriteAllText("$($folders.documents)\desktop.ini", $ini, [Text.Encoding]::Unicode)
  [IO.File]::WriteAllText("$($folders.downloads)\desktop.ini", $ini, [Text.Encoding]::ASCII)
  foreach ($k in 'documents', 'downloads') {
    (Get-Item -LiteralPath "$($folders[$k])\desktop.ini").Attributes = 'Hidden, System, Archive'
    (Get-Item -LiteralPath $folders[$k]).Attributes = 'ReadOnly, Directory'
  }
  $before = Snapshot $soft; $foldersBefore = FolderState

  Write-Host 'Install Koi, then Dewdrop'
  Install 'Koi'
  Install 'Dewdrop'
  $places = @(Get-IconPlaces $soft $folders (Get-FixedDrives))
  Check 'every place points to a Dewdrop icon that exists' (-not @($places | Where-Object { $v = (Get-Place $_).Value; $v -notlike "$dest\Dewdrop\*,0" -or -not (Test-Path -LiteralPath $v.Replace(',0', '')) }))
  Check 'the Recycle Bin still shows as full' ((Get-RawValue $binKey '') -eq "$dest\Dewdrop\recycle-bin-full.ico,0")
  Check 'desktop.ini keeps its other lines' ((Get-Content -LiteralPath "$($folders.documents)\desktop.ini" -Raw).Contains('LocalizedResourceName=@%SystemRoot%\system32\shell32.dll,-21770'))
  Check 'desktop.ini stays hidden' ((Get-Item -LiteralPath "$($folders.downloads)\desktop.ini" -Force).Attributes -band [IO.FileAttributes]::Hidden)
  foreach ($k in $folders.Keys) {
    $info = New-Object IconCheck.Native+Info
    [void][IconCheck.Native]::SHGetFileInfoW($folders[$k], 0, [ref]$info, [Runtime.InteropServices.Marshal]::SizeOf($info), 0x1000)   # SHGFI_ICONLOCATION
    Check "Windows finds the new icon of the $k folder" ($info.name -like "*\Dewdrop\$k.ico")
  }

  Write-Host 'Uninstall'
  Set-Value $binKey '' (Get-RawValue $binKey 'empty') 'ExpandString'   # the bin was emptied meanwhile
  Uninstall
  Check 'the emptied Recycle Bin shows as empty' ((Get-RawValue $binKey '') -eq '%SystemRoot%\System32\imageres.dll,-55')
  Set-Value $binKey '' '%SystemRoot%\System32\imageres.dll,-54' 'ExpandString'
  Check 'registry back exactly' ((Snapshot $soft) -eq $before)
  (Get-Item -LiteralPath $folders.music -Force).Attributes = 'Directory'
  Check 'folders back exactly' ((FolderState) -eq $foldersBefore)
  Check 'files deleted' (-not (Test-Path -LiteralPath "$temp\fezcurico"))

  Write-Host 'Uninstall after changing an icon by hand'
  Install 'Shard'
  Set-Value "$clsid\{20D04FE0-3AEA-1069-A2D8-08002B30309D}\DefaultIcon" '' 'C:\newer.ico,0' 'String'
  Uninstall
  Check 'the newer icon stays' ((Get-RawValue "$clsid\{20D04FE0-3AEA-1069-A2D8-08002B30309D}\DefaultIcon" '') -eq 'C:\newer.ico,0')

  Write-Host 'An account that never changed an icon'
  Remove-Item -LiteralPath $soft -Recurse -Force
  New-Item -Path $clsid, "$soft\Classes\Applications" -Force | Out-Null
  $before = Snapshot $soft
  Install 'Pinwheel'
  Uninstall
  Check 'nothing left behind' ((Snapshot $soft) -eq $before)

  Write-Host 'Plain folders'
  $plain = @{ Destination = "$temp\ProgramData"; Key = "$soft\Shell Icons" }
  $before = Snapshot $soft
  $script = Join-Path $repo 'tools\plain-folders.ps1'
  & $script -Icon (Join-Path $repo 'icons\Koi\ico\folder.ico') @plain
  & $script -Icon (Join-Path $repo 'icons\Shard\ico\folder.ico') @plain
  Check 'both folder pictures set' (@('3', '4' | Where-Object { (Get-RawValue $plain.Key $_) -eq "$temp\ProgramData\folder-Shard.ico,0" }).Count -eq 2)
  & $script -Restore @plain
  Check 'nothing left behind' ((Snapshot $soft) -eq $before -and -not (Test-Path -LiteralPath $plain.Destination))
  New-Item -Path $plain.Key -Force | Out-Null; Set-Value $plain.Key '3' 'C:\mine.ico' 'String'
  $before = Snapshot $soft
  & $script -Icon (Join-Path $repo 'icons\Koi\ico\folder.ico') @plain
  & $script -Restore @plain
  Check 'an earlier folder picture comes back' ((Snapshot $soft) -eq $before)

  Write-Host 'Your real settings'
  Check 'not touched by these tests' ((Live) -eq $liveBefore)
} finally {
  Remove-Item -LiteralPath $soft -Recurse -Force -ErrorAction SilentlyContinue
  Remove-Item -LiteralPath $temp -Recurse -Force -ErrorAction SilentlyContinue
}
if ($script:failed) { Write-Host "$script:failed failed" -ForegroundColor Red; exit 1 }
Write-Host 'All passed' -ForegroundColor Green
