$ErrorActionPreference = "SilentlyContinue"

$InstallDir = Join-Path $env:LOCALAPPDATA "VoliaLabs\AtlasOsteosintesis"
$ShortcutTitle = "Volia Labs - Simulador de Osteosintesis.lnk"
$RegPath = "HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall\VoliaAtlasOsteosintesis"

Get-Process -Name "VoliaAtlasOsteosintesis" | Stop-Process -Force

foreach ($Folder in @([Environment]::GetFolderPath("Desktop"), [Environment]::GetFolderPath("Programs"))) {
  if (-not $Folder) { continue }
  $LnkPath = Join-Path $Folder $ShortcutTitle
  if (Test-Path $LnkPath) {
    Remove-Item $LnkPath -Force
  }
}

if (Test-Path $RegPath) {
  Remove-Item $RegPath -Recurse -Force
}

if (Test-Path $InstallDir) {
  Start-Process -FilePath "cmd.exe" -ArgumentList "/c timeout /t 2 >nul & rmdir /s /q `"$InstallDir`"" -WindowStyle Hidden
}

Write-Host "Volia Labs · Simulador de Osteosintesis desinstalado."
