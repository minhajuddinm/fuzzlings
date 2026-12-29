# Starts Fuzzlings and connects a Quest over USB. Leave it running while you play; Ctrl+C stops it.
$port = 8090
$adb = (Get-Command adb -ErrorAction SilentlyContinue).Source
if (-not $adb) { $adb = Get-ChildItem 'D:\Unity\*\Editor\Data\PlaybackEngines\AndroidPlayer\SDK\platform-tools\adb.exe' -ErrorAction SilentlyContinue | Select-Object -First 1 -ExpandProperty FullName }
if (-not $adb) { Write-Host 'adb was not found. Install Android platform-tools.'; exit 1 }
$server = $null
try { Invoke-WebRequest "http://localhost:$port/" -UseBasicParsing -TimeoutSec 2 | Out-Null } catch { $server = Start-Process node -ArgumentList "`"$PSScriptRoot\server.mjs`"" -NoNewWindow -PassThru }
$was = ''
try {
  while ($true) {
    $now = 'none'
    if (& $adb devices | Select-String "\tdevice$") {
      if (((& $adb reverse --list) -join ' ') -notmatch "tcp:$port tcp:$port") { & $adb reverse "tcp:$port" "tcp:$port" | Out-Null }
      if ($LASTEXITCODE -eq 0) { $now = 'ready' }
    }
    if ($now -ne $was) {
      if ($now -eq 'ready') { Write-Host "$(Get-Date -Format T)  Ready. In the Quest browser open http://localhost:$port" }
      else { Write-Host "$(Get-Date -Format T)  No headset yet. Check the cable, developer mode, and the USB prompt inside the headset." }
      $was = $now
    }
    Start-Sleep -Seconds 2
  }
} finally { if ($server) { Stop-Process -Id $server.Id -ErrorAction SilentlyContinue } }
