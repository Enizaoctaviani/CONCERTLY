$ErrorActionPreference = "Stop"

$refDir = Join-Path (Split-Path $PSScriptRoot -Parent) "..\stitch-reference"
$outDir = Join-Path (Split-Path $PSScriptRoot -Parent) "public\images"
New-Item -ItemType Directory -Force -Path $outDir | Out-Null

$rawFiles = Get-ChildItem -Path $refDir -Filter "*.html" | Where-Object {
  $_.Name -notlike "*.clean.html" -and $_.Name -notlike "*.body.html"
}

$saved = @{}
foreach ($file in $rawFiles) {
  $text = [System.IO.File]::ReadAllText($file.FullName, [System.Text.Encoding]::UTF8)
  $imgTags = [regex]::Matches($text, '(?s)<img\b[^>]*>')
  foreach ($tag in $imgTags) {
    $srcMatch = [regex]::Match($tag.Value, 'src="data:image/([^;]+);base64,([^"]+)"')
    $nameMatch = [regex]::Match($tag.Value, 'data-stitch-original-src="[^"]*?images/([^"]+)"')
    if ($srcMatch.Success -and $nameMatch.Success) {
      $name = $nameMatch.Groups[1].Value
      if (-not $saved.ContainsKey($name)) {
        try {
          $bytes = [Convert]::FromBase64String($srcMatch.Groups[2].Value)
          [System.IO.File]::WriteAllBytes((Join-Path $outDir $name), $bytes)
          $saved[$name] = $bytes.Length
        } catch {
          Write-Output "ERR $name :: $($_.Exception.Message)"
        }
      }
    }
  }
}

$saved.GetEnumerator() | Sort-Object Name | ForEach-Object {
  Write-Output ("{0,-40} {1,10} bytes" -f $_.Key, $_.Value)
}
