# Shared by the install and uninstall scripts.
$PackNames = 'Shard', 'Pinwheel', 'Koi', 'Dewdrop', 'Mochi', 'Liftoff', 'Runestone', 'Clockwork', 'Aurora', 'Arcade'

# Registry value name -> file name, in the order Windows lists the pointers in a scheme.
$Pointers = [ordered]@{
  Arrow = 'arrow'; Help = 'help'; AppStarting = 'working'; Wait = 'busy'; Crosshair = 'precision'; IBeam = 'text'
  NWPen = 'handwriting'; No = 'unavailable'; SizeNS = 'resize-vertical'; SizeWE = 'resize-horizontal'
  SizeNWSE = 'resize-diagonal-1'; SizeNESW = 'resize-diagonal-2'; SizeAll = 'move'; UpArrow = 'alternate'
  Hand = 'link'; Pin = 'location'; Person = 'person'
}

$LiveRegistryPath = 'HKCU:\Control Panel\Cursors'
$FolderName = 'fezcurico'
$OldFolderName = 'fez-cursors'   # the project's first name; install-pointers.ps1 moves such an install over

function Write-Step($msg) { Write-Host "==> $msg" -ForegroundColor Cyan }

# Reads a value without expanding %VARIABLES%; $null when it doesn't exist. '' is the key's default value.
function Get-RawValue($path, $name) {
  (Get-Item -LiteralPath $path).GetValue($name, $null, 'DoNotExpandEnvironmentNames')
}

function Set-Value($path, $name, $value, $type) {
  if (-not $name) { $name = '(default)' }
  New-ItemProperty -LiteralPath $path -Name $name -Value $value -PropertyType $type -Force | Out-Null
}

# True when the pointer in use is one of ours.
function Test-OursActive($path) { Test-OurPath (Get-RawValue $path 'Arrow') }
function Test-OurPath($value) { "$value" -like "*\$FolderName\*" -or "$value" -like "*\$OldFolderName\*" }

# Deletes the packs and the backup, then the folder itself if nothing else is in it.
function Remove-PackFolder($folder) {
  if (-not (Test-Path -LiteralPath $folder)) { return }
  foreach ($name in $PackNames) {
    $dir = Join-Path $folder $name
    if (Test-Path -LiteralPath $dir) { Remove-Item -LiteralPath $dir -Recurse -Force }
  }
  Remove-Item -LiteralPath (Join-Path $folder 'previous.json') -Force -ErrorAction SilentlyContinue
  if (-not (Get-ChildItem -LiteralPath $folder -Force)) { Remove-Item -LiteralPath $folder -Force }
}

# Makes Windows load the pointers named in the registry. No sign-out needed.
function Update-Pointers($path) {
  if ($path -ne $LiveRegistryPath) { return }   # tests use their own key and must not touch the real pointer
  if (-not ('Fezcurico.Native' -as [type])) {
    Add-Type -Namespace Fezcurico -Name Native -MemberDefinition '[DllImport("user32.dll", SetLastError = true)] public static extern bool SystemParametersInfo(uint action, uint param, IntPtr value, uint flags);'
  }
  if (-not [Fezcurico.Native]::SystemParametersInfo(0x57, 0, [IntPtr]::Zero, 2)) {   # SPI_SETCURSORS, SPIF_SENDCHANGE
    Write-Warning 'Windows did not reload the pointers. Sign out and back in to see them.'
  }
}
