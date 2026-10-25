<#
  Builds the site's sounds from the Higgsfield clips in assets/audio-src.

  Each cue is cut from the part of its source clip where the action happens,
  given short fades, loudness-matched, and saved as MP3 in public/audio.
  The ambience is made into a seamless loop with a crossfade.

  Usage (from the project root):
    powershell -ExecutionPolicy Bypass -File scripts\make-audio.ps1
  If ffmpeg is not on PATH, set $env:FFMPEG to the full path of ffmpeg.exe.
#>
$ErrorActionPreference = "Stop"
$ffmpeg = if ($env:FFMPEG) { $env:FFMPEG } else { "ffmpeg" }
$src = "assets/audio-src"
$out = "public/audio"
New-Item -ItemType Directory -Force $out | Out-Null

# name, source clip, start s, end s, fade-in s, fade-out s, target loudness (LUFS)
$cues = @(
  @("rustle", "vine-2",   1.20, 2.05, 0.05, 0.25, -24),
  @("snap",   "vine-3",   2.00, 4.70, 0.01, 0.60, -19),
  @("splash", "splash-4", 0.50, 3.60, 0.005, 1.00, -18),
  @("cheese", "cheese-6", 0.40, 3.60, 0.02, 0.40, -21),
  @("tiles",  "tiles-9",  0.30, 4.90, 0.01, 0.80, -19),
  @("fire",   "fire-10",  0.00, 5.00, 0.40, 1.20, -21)
)

function Measure-Lufs([string]$file) {
  # ffmpeg prints the measurement on stderr; PowerShell 5.1 must not treat that as an error.
  $ErrorActionPreference = "Continue"
  $log =& $ffmpeg -hide_banner -nostats -i $file -af ebur128=framelog=quiet -f null - 2>&1 | Out-String
  if ($log -match "I:\s+(-?[\d.]+) LUFS") { return [double]$Matches[1] }
  throw "Could not measure loudness of $file"
}

function Export-Normalized([string]$tmp, [string]$target, [double]$lufs) {
  $gain = $lufs - (Measure-Lufs $tmp)
  & $ffmpeg -hide_banner -loglevel error -y -i $tmp `
    -af "volume=${gain}dB,alimiter=limit=0.89:level=false" -ar 44100 -c:a libmp3lame -b:a 128k $target
  if ($LASTEXITCODE -ne 0) { throw "ffmpeg failed writing $target" }
  Remove-Item $tmp
  "{0,-8} {1,6:N1} dB  ->  {2}" -f [IO.Path]::GetFileNameWithoutExtension($target), $gain, $target | Write-Host
}

foreach ($c in $cues) {
  $name, $file, $start, $end, $fin, $fout, $lufs = $c
  $wav = Join-Path $src "$file.wav"
  if (-not (Test-Path $wav)) {
    & $ffmpeg -hide_banner -loglevel error -y -i (Join-Path $src "$file.mp4") -vn -ac 2 -ar 48000 $wav
  }
  $len = $end - $start
  $tmp = Join-Path $env:TEMP "fv-$name.wav"
  & $ffmpeg -hide_banner -loglevel error -y -i $wav `
    -af "atrim=${start}:${end},asetpts=PTS-STARTPTS,afade=t=in:d=${fin},afade=t=out:st=$($len - $fout):d=${fout}" $tmp
  Export-Normalized $tmp (Join-Path $out "$name.mp3") $lufs
}

# Ambience: 14 s of steady fire crackle, crossfaded end-into-start so it loops without a seam.
$amb = Join-Path $src "amb-1.wav"
if (-not (Test-Path $amb)) { & $ffmpeg -hide_banner -loglevel error -y -i (Join-Path $src "amb-1.mp4") -vn -ac 2 -ar 48000 $amb }
$x = 1.5; $a = 0.5; $b = 14.5
$tmp = Join-Path $env:TEMP "fv-ambience.wav"
$filter = @(
  "[0:a]atrim=${a}:${b},asetpts=PTS-STARTPTS,asplit=3[h][m][t]",
  "[h]atrim=0:${x},asetpts=PTS-STARTPTS,afade=t=in:d=${x}:curve=qsin[head]",
  "[t]atrim=$($b - $a - $x):$($b - $a),asetpts=PTS-STARTPTS,afade=t=out:d=${x}:curve=qsin[tail]",
  "[head][tail]amix=inputs=2:normalize=0[joint]",
  "[m]atrim=${x}:$($b - $a - $x),asetpts=PTS-STARTPTS[body]",
  "[joint][body]concat=n=2:v=0:a=1[out]"
) -join ";"
& $ffmpeg -hide_banner -loglevel error -y -i $amb -filter_complex $filter -map "[out]" $tmp
if ($LASTEXITCODE -ne 0) { throw "ffmpeg failed building the ambience loop" }
Export-Normalized $tmp (Join-Path $out "ambience.mp3") -24

$files = Get-ChildItem $out -Filter *.mp3
Write-Host ("Done: {0} files, {1:N2} MB" -f $files.Count, (($files | Measure-Object Length -Sum).Sum / 1MB))
