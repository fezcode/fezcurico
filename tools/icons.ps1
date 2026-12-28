# Shared by install-icons.ps1 and uninstall-icons.ps1. Load common.ps1 first.
$SetNames = 'Pinwheel', 'Dewdrop', 'Koi', 'Shard'
$LiveSoftwarePath = 'HKCU:\Software'
$IconFolder = "%LOCALAPPDATA%\$FolderName\icons"

if (-not ('Fezcurico.Shell' -as [type])) {
  Add-Type -Namespace Fezcurico -Name Shell -MemberDefinition @'
[DllImport("kernel32", CharSet = CharSet.Unicode, SetLastError = true)] public static extern bool WritePrivateProfileString(string section, string key, string value, string file);
[DllImport("kernel32", CharSet = CharSet.Unicode)] public static extern int GetPrivateProfileString(string section, string key, string missing, System.Text.StringBuilder value, int size, string file);
[DllImport("shell32", CharSet = CharSet.Unicode)] public static extern void SHChangeNotify(int what, uint flags, string item, IntPtr other);
'@
}

# Folder name in a set -> the folder on this PC. Moved folders (OneDrive, another drive) are found too.
function Get-UserFolders {
  $all = [ordered]@{
    documents = [Environment]::GetFolderPath('MyDocuments')
    downloads = (New-Object -ComObject Shell.Application).NameSpace('shell:Downloads').Self.Path
    pictures  = [Environment]::GetFolderPath('MyPictures')
    music     = [Environment]::GetFolderPath('MyMusic')
    videos    = [Environment]::GetFolderPath('MyVideos')
  }
  $found = [ordered]@{}
  foreach ($k in $all.Keys) {
    $path = $all[$k]
    if ($path -and (Test-Path -LiteralPath $path) -and $path.TrimEnd('\') -ne $env:USERPROFILE -and (Split-Path $path)) { $found[$k] = $path }
  }
  $found
}

function Get-FixedDrives { [IO.DriveInfo]::GetDrives() | Where-Object DriveType -eq 'Fixed' | ForEach-Object { $_.Name.Substring(0, 1) } }

# Every place an icon goes: a registry value, or the icon line in a folder's desktop.ini.
function Get-IconPlaces($software, $folders, $drives) {
  $clsid = "$software\Microsoft\Windows\CurrentVersion\Explorer\CLSID"
  $bin = "$clsid\{645FF040-5081-101B-9F08-00AA002F954E}\DefaultIcon"
  [pscustomobject]@{ Id = 'this-pc'; Kind = 'registry'; Path = "$clsid\{20D04FE0-3AEA-1069-A2D8-08002B30309D}\DefaultIcon"; Name = ''; Icon = 'this-pc' }
  [pscustomobject]@{ Id = 'network'; Kind = 'registry'; Path = "$clsid\{F02C1A0D-BE21-4350-88B0-7367FC96EF3C}\DefaultIcon"; Name = ''; Icon = 'network' }
  [pscustomobject]@{ Id = 'user-files'; Kind = 'registry'; Path = "$clsid\{59031A47-3F72-44A7-89C5-5595FE6B30EE}\DefaultIcon"; Name = ''; Icon = 'user-files' }
  [pscustomobject]@{ Id = 'bin-empty'; Kind = 'registry'; Path = $bin; Name = 'empty'; Icon = 'recycle-bin-empty' }
  [pscustomobject]@{ Id = 'bin-full'; Kind = 'registry'; Path = $bin; Name = 'full'; Icon = 'recycle-bin-full' }
  foreach ($d in $drives) {
    [pscustomobject]@{ Id = "drive-$d"; Kind = 'registry'; Path = "$software\Classes\Applications\Explorer.exe\Drives\$d\DefaultIcon"; Name = ''; Icon = 'drive' }
  }
  foreach ($k in $folders.Keys) { [pscustomobject]@{ Id = $k; Kind = 'folder'; Path = $folders[$k]; Name = 'IconResource'; Icon = $k } }
}

function Test-OurIcon($value) { "$value" -like "*\$FolderName\*" }

# What a place holds now: @{ Value; Type }, or $null when nothing is set there.
function Get-Place($p) {
  if ($p.Kind -eq 'registry') {
    if (-not (Test-Path -LiteralPath $p.Path)) { return $null }
    $value = Get-RawValue $p.Path $p.Name
    if ($null -eq $value) { return $null }
    return @{ Value = $value; Type = "$((Get-Item -LiteralPath $p.Path).GetValueKind($p.Name))" }
  }
  $text = New-Object Text.StringBuilder 2048
  $length = [Fezcurico.Shell]::GetPrivateProfileString('.ShellClassInfo', $p.Name, '', $text, 2048, (Join-Path $p.Path 'desktop.ini'))
  if ($length) { @{ Value = "$text"; Type = 'Ini' } } else { $null }
}

# Writes a value, or removes it when $value is $null.
function Set-Place($p, $value, $type) {
  if ($p.Kind -eq 'registry') {
    if ($null -ne $value) {
      if (-not (Test-Path -LiteralPath $p.Path)) { New-Item -Path $p.Path -Force | Out-Null }
      Set-Value $p.Path $p.Name $value $type
    } elseif (Test-Path -LiteralPath $p.Path) {
      $key = (Get-Item -LiteralPath $p.Path).OpenSubKey('', $true); $key.DeleteValue($p.Name, $false); $key.Close()
      Remove-EmptyKeys $p.Path
    }
    return
  }
  $ini = Join-Path $p.Path 'desktop.ini'
  $isNew = -not (Test-Path -LiteralPath $ini)
  if ($isNew -and $null -eq $value) { return }
  if ($isNew) { [IO.File]::WriteAllText($ini, "[.ShellClassInfo]`r`n", [Text.Encoding]::Unicode) }
  if (-not [Fezcurico.Shell]::WritePrivateProfileString('.ShellClassInfo', $p.Name, $(if ($null -eq $value) { [NullString]::Value } else { $value }), $ini)) {
    Write-Warning "Could not change the icon of $($p.Path)"
    return
  }
  if ($isNew) {
    (Get-Item -LiteralPath $ini -Force).Attributes = 'Hidden, System, Archive'
    (Get-Item -LiteralPath $p.Path -Force).Attributes = (Get-Item -LiteralPath $p.Path -Force).Attributes -bor [IO.FileAttributes]::ReadOnly   # tells Explorer to read desktop.ini
  } elseif ($null -eq $value -and ((Get-Content -LiteralPath $ini -Raw) -replace '\s').TrimStart([char]0xFEFF) -eq '[.ShellClassInfo]') {
    Remove-Item -LiteralPath $ini -Force   # nothing but our own empty section is left
  }
}

# Removes a key install-icons.ps1 had to create, and its parents, as long as nothing is in them. Stops at Classes and CLSID.
function Remove-EmptyKeys($path) {
  while ((Split-Path $path -Leaf) -notin 'Classes', 'Applications', 'CLSID', 'Software') {
    $key = Get-Item -LiteralPath $path
    if ($key.ValueCount -or $key.SubKeyCount) { return }
    Remove-Item -LiteralPath $path
    $path = Split-Path $path
  }
}

# The bin's unnamed value is the picture on show: a copy of 'full' or 'empty' that Windows swaps as the bin fills.
function Set-BinPicture($places, $before) {
  $empty = $places | Where-Object Id -eq 'bin-empty'; $full = $places | Where-Object Id -eq 'bin-full'
  $isFull = $before.Shown -and $before.Shown -eq $before.Full
  $now = Get-Place $(if ($isFull) { $full } else { $empty })
  $shown = [pscustomobject]@{ Kind = 'registry'; Path = $empty.Path; Name = '' }
  if ($now) { Set-Place $shown $now.Value $now.Type } else { Set-Place $shown $null }
}
function Get-BinPicture($places) {
  $path = ($places | Where-Object Id -eq 'bin-empty').Path
  if (-not (Test-Path -LiteralPath $path)) { return @{} }
  @{ Shown = Get-RawValue $path ''; Full = Get-RawValue $path 'full' }
}

# Tells Explorer to read the icons again.
function Update-Icons($software, $folders) {
  if ($software -ne $LiveSoftwarePath) { return }   # tests use their own key
  foreach ($f in $folders.Values) { [Fezcurico.Shell]::SHChangeNotify(0x2000, 0x1005, $f, [IntPtr]::Zero) }   # SHCNE_UPDATEITEM
  [Fezcurico.Shell]::SHChangeNotify(0x08000000, 0x1000, $null, [IntPtr]::Zero)                                  # SHCNE_ASSOCCHANGED
  $tool = Join-Path $env:SystemRoot 'System32\ie4uinit.exe'
  if (Test-Path -LiteralPath $tool) { & $tool -show }
}
