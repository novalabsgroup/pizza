<#
  Turns the AI video clips into WebP frame sequences for the scroll film.

  Expected layout (clips play in name order inside each sequence folder):
    assets/clips/1-vine/01.mp4
    assets/clips/2-kitchen/01.mp4, 02.mp4, 03.mp4, 04.mp4

  Output (two sizes, the site picks one by screen width):
    public/frames/<sequence>/desktop/0001.webp ...
    public/frames/<sequence>/mobile/0001.webp ...
    public/frames/manifest.json   (frame counts + per-clip counts)

  Usage (from the project root):
    powershell -ExecutionPolicy Bypass -File scripts\make-frames.ps1 [-Fps 24] [-Quality 62]
  If ffmpeg is not on PATH, set $env:FFMPEG to the full path of ffmpeg.exe.
#>
param(
  [string]$Clips = "assets/clips",
  [string]$Out = "public/frames",
  [int]$Fps = 24,
  [int]$Quality = 62,
  [int]$DesktopWidth = 1600,
  [int]$MobileWidth = 960
)

$ErrorActionPreference = "Stop"
$ffmpeg = if ($env:FFMPEG) { $env:FFMPEG } else { "ffmpeg" }
if (-not (Get-Command $ffmpeg -ErrorAction SilentlyContinue)) {
  throw "ffmpeg not found. Install it with: winget install --id Gyan.FFmpeg -e   (then reopen the terminal)"
}

$sequences = Get-ChildItem $Clips -Directory -ErrorAction SilentlyContinue | Sort-Object Name
if (-not $sequences) { throw "No sequence folders in $Clips (expected e.g. $Clips/1-vine)" }
New-Item -ItemType Directory -Force $Out | Out-Null
$sizes = [ordered]@{ desktop = $DesktopWidth; mobile = $MobileWidth }
$manifest = [ordered]@{ fps = $Fps; sizes = $sizes; sequences = [ordered]@{} }

foreach ($seq in $sequences) {
  $files = Get-ChildItem $seq.FullName -Filter *.mp4 -File | Sort-Object Name
  if (-not $files) { Write-Warning "Skipping $($seq.Name): no .mp4 clips"; continue }
  $seqDir = Join-Path $Out $seq.Name
  if (Test-Path $seqDir) { Remove-Item -Recurse -Force $seqDir }

  $counts = @()
  foreach ($size in $sizes.Keys) {
    $dir = Join-Path $seqDir $size
    New-Item -ItemType Directory -Force $dir | Out-Null
    $width = $sizes[$size]
    $sizeCounts = @()
    $next = 1
    foreach ($clip in $files) {
      # Each clip continues the numbering of the previous one in the same folder.
      & $ffmpeg -hide_banner -loglevel error -y -i $clip.FullName `
        -vf "fps=$Fps,scale=${width}:-2:flags=lanczos" -c:v libwebp -quality $Quality `
        -start_number $next "$dir/%04d.webp"
      if ($LASTEXITCODE -ne 0) { throw "ffmpeg failed on $($clip.FullName)" }
      $total = (Get-ChildItem $dir -Filter *.webp).Count
      $sizeCounts += ($total - $next + 1)
      $next = $total + 1
    }
    $frames = Get-ChildItem $dir -Filter *.webp
    Write-Host ("{0,-10} {1,-8} {2,4} frames  {3,6:N1} MB" -f $seq.Name, $size, $frames.Count, (($frames | Measure-Object Length -Sum).Sum / 1MB))
    if ($size -eq "desktop") { $counts = $sizeCounts }
  }

  $manifest.sequences[$seq.Name] = [ordered]@{ frames = ($counts | Measure-Object -Sum).Sum; clips = $counts }
}

$manifestPath = Join-Path (Resolve-Path $Out) "manifest.json"
[IO.File]::WriteAllText($manifestPath, ($manifest | ConvertTo-Json -Depth 5))
Write-Host "Wrote $manifestPath"
