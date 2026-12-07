# 番茄钟 native 模块构建脚本（参考 PenCG/native/build-net.ps1）
# 产物：libs/libjsapi_pomonative.so（aarch64-linux-gnu.2.17）

$ErrorActionPreference = "Stop"

# zig.exe 定位：env 优先，环境变量回退
$ZigExe = Join-Path $PSScriptRoot "..\..\env\pyzig\ziglang\zig.exe"
if (-not (Test-Path $ZigExe)) {
    $ZigExe = $env:ZIG_EXE
}
if (-not $ZigExe -or -not (Test-Path $ZigExe)) {
    throw "zig.exe not found: $ZigExe (set ZIG_EXE or create env\pyzig\ziglang\zig.exe)"
}
Write-Host "zig: $ZigExe"

# 仓库根目录（build.ps1 位于 <root>\native\ 下）
$Root = [string](Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$LibsDir = [string](Join-Path $Root "libs")
if (-not (Test-Path -LiteralPath $LibsDir)) { New-Item -ItemType Directory -Path $LibsDir | Out-Null }

# 全局/本地缓存目录指向 TEMP，不在项目目录下生成 zig-cache
$CacheDir = [string](Join-Path $env:TEMP "pomo-zig-cache")
if (-not (Test-Path -LiteralPath $CacheDir)) { New-Item -ItemType Directory -Path $CacheDir | Out-Null }
$env:ZIG_GLOBAL_CACHE_DIR = $CacheDir
$env:ZIG_LOCAL_CACHE_DIR = $CacheDir

$SoOut = Join-Path $LibsDir "libjsapi_pomonative.so"

$Args = @(
    "cc",
    "-target", "aarch64-linux-gnu.2.17",
    "-O2", "-g0",
    "-Wl,-s",
    "-fPIC", "-shared",
    "-fvisibility=hidden",
    "-I", (Join-Path $Root "native\iot-miniapp-sdk\include"),
    "-o", $SoOut,
    (Join-Path $Root "native\csrc\pomonative.c"),
    (Join-Path $Root "native\stubs-aarch64\libquickjs.so"),
    "-lpthread",
    "-Wl,-soname,libjsapi_pomonative.so"
)

Write-Host ("zig cc " + ($Args -join " "))

& $ZigExe @Args
if ($LASTEXITCODE -ne 0) {
    throw "zig cc failed with exit code $LASTEXITCODE"
}

if (-not (Test-Path $SoOut)) {
    throw "expected output not produced: $SoOut"
}

$Size = (Get-Item $SoOut).Length
Write-Host "OK: $SoOut ($Size bytes)"
