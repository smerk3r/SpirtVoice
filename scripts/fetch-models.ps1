# Downloads the real DeepFilterNet3 speech-enhancement model.
$ErrorActionPreference = "Stop"
$root = Join-Path $PSScriptRoot ".."
$modelDir = Join-Path $root "models/deepfilternet3"
$tmp = Join-Path $env:RUNNER_TEMP "deepfilternet3.tar.gz"
New-Item -ItemType Directory -Force -Path $modelDir | Out-Null
$url = "https://github.com/Rikorose/DeepFilterNet/raw/7b14b895fe7fc42cab72b4a4c1e49c982bd6404b/models/DeepFilterNet3_onnx.tar.gz"
Invoke-WebRequest -Uri $url -OutFile $tmp
$expected = "c94d91f70911001c946e0fabb4aa9adc37045f45a03b56008cb0c8244cb63616"
$actual = (Get-FileHash -Path $tmp -Algorithm SHA256).Hash.ToLowerInvariant()
if ($actual -ne $expected) { throw "DeepFilterNet3 archive checksum mismatch: $actual" }
$extract = Join-Path $env:RUNNER_TEMP "deepfilternet3-extract"
New-Item -ItemType Directory -Force -Path $extract | Out-Null
tar -xzf $tmp -C $extract
$onnx = Get-ChildItem -Path $extract -Recurse -Filter "*.onnx"
if ($onnx.Count -lt 3) { throw "Expected DeepFilterNet3 ONNX model files were not found." }
foreach ($file in $onnx) { Copy-Item $file.FullName $modelDir -Force }
$config = Get-ChildItem -Path $extract -Recurse -Filter "config.ini" | Select-Object -First 1
if ($null -eq $config) { throw "DeepFilterNet3 config.ini was not found." }
Copy-Item $config.FullName $modelDir -Force
Write-Host "DeepFilterNet3 model files staged:"
Get-ChildItem $modelDir | Select-Object Name,Length
