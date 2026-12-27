# Shared by install.ps1 and uninstall.ps1.
$PackNames = 'Shard', 'Pinwheel', 'Koi', 'Dewdrop'

# Registry value name -> file name, in the order Windows lists the pointers in a scheme.
$Pointers = [ordered]@{
  Arrow = 'arrow'; Help = 'help'; AppStarting = 'working'; Wait = 'busy'; Crosshair = 'precision'; IBeam = 'text'
  NWPen = 'handwriting'; No = 'unavailable'; SizeNS = 'resize-vertical'; SizeWE = 'resize-horizontal'
  SizeNWSE = 'resize-diagonal-1'; SizeNESW = 'resize-diagonal-2'; SizeAll = 'move'; UpArrow = 'alternate'
  Hand = 'link'; Pin = 'location'; Person = 'person'
}

$LiveRegistryPath = 'HKCU:\Control Panel\Cursors'
$FolderName = 'fez-cursors'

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
function Test-OursActive($path) { "$(Get-RawValue $path 'Arrow')" -like "*\$FolderName\*" }

# Makes Windows load the pointers named in the registry. No sign-out needed.
function Update-Pointers($path) {
  if ($path -ne $LiveRegistryPath) { return }   # tests use their own key and must not touch the real pointer
  if (-not ('FezCursors.Native' -as [type])) {
    Add-Type -Namespace FezCursors -Name Native -MemberDefinition '[DllImport("user32.dll", SetLastError = true)] public static extern bool SystemParametersInfo(uint action, uint param, IntPtr value, uint flags);'
  }
  if (-not [FezCursors.Native]::SystemParametersInfo(0x57, 0, [IntPtr]::Zero, 2)) {   # SPI_SETCURSORS, SPIF_SENDCHANGE
    Write-Warning 'Windows did not reload the pointers. Sign out and back in to see them.'
  }
}
