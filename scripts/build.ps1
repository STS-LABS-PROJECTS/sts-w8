# STS-W8 — STS LABS by Stereotape Syndicate
# Copyright (C) 2026 STS LABS by Stereotape Syndicate
# SPDX-License-Identifier: GPL-3.0-or-later
#
# Builds the interface (node ui/build.mjs), then the VST3, the CLAP and the command-line renderer into build\out.
#   scripts\build.ps1                       all three, Release
#   scripts\build.ps1 -Targets vst3,clap     only these (vst3, clap, app, render)
#   scripts\build.ps1 -IPlug2Dir C:\iPlug2   use an iPlug2 checkout that already has its SDKs
#   scripts\build.ps1 -CMakeArgs '-DFETCHCONTENT_SOURCE_DIR_WIL=C:/src/wil'   extra configure options
param([string[]]$Targets = @('vst3', 'clap', 'render'), [string]$Config = 'Release', [string]$IPlug2Dir = '', [string[]]$CMakeArgs = @())
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot

function Find-CMake {
  $c = Get-Command cmake -ErrorAction SilentlyContinue
  if ($c) { return $c.Source }
  $vswhere = Join-Path ${env:ProgramFiles(x86)} 'Microsoft Visual Studio\Installer\vswhere.exe'
  if (Test-Path $vswhere) {
    $vs = & $vswhere -latest -products * -requires Microsoft.VisualStudio.Component.VC.Tools.x86.x64 -property installationPath
    if ($vs) { $p = Join-Path $vs 'Common7\IDE\CommonExtensions\Microsoft\CMake\CMake\bin\cmake.exe'; if (Test-Path $p) { return $p } }
  }
  throw 'CMake not found: install Visual Studio 2022 with "Desktop development with C++" (it includes CMake), or CMake from https://cmake.org/download/'
}
$cmake = Find-CMake

if (Get-Command node -ErrorAction SilentlyContinue) {
  node (Join-Path $root 'ui\build.mjs')
  if ($LASTEXITCODE) { throw 'node ui/build.mjs failed' }
} elseif (Test-Path (Join-Path $root 'web\index.html')) {
  Write-Warning 'Node.js not found: using the web\ folder that is already there (install Node.js 18+ to rebuild the interface)'
} else { throw 'Node.js not found: install Node.js 18+ from https://nodejs.org (it builds the interface)' }

$build = Join-Path $root 'build'
$cfg = @('-S', $root, '-B', $build, '-G', 'Visual Studio 17 2022', '-A', 'x64', '-DIGRAPHICS_RENDERER=GL2', '-DIPLUG_DEPLOY_PLUGINS=OFF')
if ($IPlug2Dir) { $cfg += "-DIPLUG2_DIR=$($IPlug2Dir -replace '\\', '/')" }
$cfg += $CMakeArgs
& $cmake @cfg
if ($LASTEXITCODE) { throw 'CMake configure failed (did you run scripts\setup.ps1?)' }

# one target at a time: the VST3 and CLAP targets share intermediate files
foreach ($t in $Targets) {
  $name = if ($t -eq 'render') { 'w8-render' } else { "STS-W8-$t" }
  & $cmake --build $build --config $Config --parallel --target $name
  if ($LASTEXITCODE) { throw "building $name failed" }
}
Write-Host "Done: $(Join-Path $build 'out')"
