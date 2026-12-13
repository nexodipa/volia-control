$ErrorActionPreference = "Stop"

$SourceDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$InstallDir = Join-Path $env:LOCALAPPDATA "VoliaLabs\AtlasOsteosintesis"
$ExeName = "VoliaAtlasOsteosintesis.exe"
$IconName = "volia-atlas.ico"
$ShortcutTitle = "Volia Labs - Simulador de Osteosintesis.lnk"
$RegPath = "HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall\VoliaAtlasOsteosintesis"

$Version = "1.7.0"
$VerFile = Join-Path $SourceDir "version.txt"
if (Test-Path $VerFile) {
  $Version = (Get-Content $VerFile -Raw).Trim()
}

Get-Process -Name "VoliaAtlasOsteosintesis" -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue

Write-Host "Instalando Volia Labs · Simulador de Osteosintesis ($Version) en $InstallDir..."
New-Item -ItemType Directory -Force -Path $InstallDir | Out-Null

$TargetWww = Join-Path $InstallDir "www"
if (Test-Path $TargetWww) {
  Remove-Item -Recurse -Force $TargetWww
}

Copy-Item (Join-Path $SourceDir $ExeName) (Join-Path $InstallDir $ExeName) -Force
Copy-Item (Join-Path $SourceDir $IconName) (Join-Path $InstallDir $IconName) -Force
Copy-Item (Join-Path $SourceDir "uninstall.ps1") (Join-Path $InstallDir "uninstall.ps1") -Force
Set-Content -Path (Join-Path $InstallDir "version.txt") -Value $Version -Encoding UTF8
Copy-Item (Join-Path $SourceDir "www") $TargetWww -Recurse -Force

$TargetExe = Join-Path $InstallDir $ExeName
$TargetIcon = Join-Path $InstallDir $IconName

$WshShell = New-Object -ComObject WScript.Shell
foreach ($Folder in @([Environment]::GetFolderPath("Desktop"), [Environment]::GetFolderPath("Programs"))) {
  if (-not $Folder) { continue }
  $LnkPath = Join-Path $Folder $ShortcutTitle
  $Shortcut = $WshShell.CreateShortcut($LnkPath)
  $Shortcut.TargetPath = $TargetExe
  $Shortcut.WorkingDirectory = $InstallDir
  $Shortcut.IconLocation = "$TargetIcon,0"
  $Shortcut.Description = "Simulador 3D interactivo de osteosintesis y portafolio Volia S.A.S."
  $Shortcut.Save()
}

$TotalBytes = (Get-ChildItem -Recurse -File $InstallDir | Measure-Object -Property Length -Sum).Sum
$SizeKB = [int][Math]::Max(1, [Math]::Round($TotalBytes / 1024))

New-Item -Path $RegPath -Force | Out-Null
Set-ItemProperty -Path $RegPath -Name "DisplayName" -Value "Volia Labs · Simulador de Osteosíntesis"
Set-ItemProperty -Path $RegPath -Name "DisplayVersion" -Value $Version
Set-ItemProperty -Path $RegPath -Name "Publisher" -Value "Volia S.A.S."
Set-ItemProperty -Path $RegPath -Name "DisplayIcon" -Value $TargetIcon
Set-ItemProperty -Path $RegPath -Name "InstallLocation" -Value $InstallDir
Set-ItemProperty -Path $RegPath -Name "EstimatedSize" -Value $SizeKB -Type DWord
Set-ItemProperty -Path $RegPath -Name "UninstallString" -Value "powershell.exe -NoProfile -ExecutionPolicy Bypass -File `"$InstallDir\uninstall.ps1`""
Set-ItemProperty -Path $RegPath -Name "NoModify" -Value 1 -Type DWord
Set-ItemProperty -Path $RegPath -Name "NoRepair" -Value 1 -Type DWord

Write-Host "Instalacion completada correctamente."
