# STS-W8 — STS LABS by Stereotape Syndicate
# Copyright (C) 2026 STS LABS by Stereotape Syndicate
# SPDX-License-Identifier: GPL-3.0-or-later
#
# Fetches what iPlug2 builds against, once: the iPlug2 submodule (if the clone was not --recursive), the VST3 SDK and the
# CLAP SDK with clap-helpers, into external\iPlug2\Dependencies\IPlug. Needs Git.
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$iplug = Join-Path $root 'external\iPlug2'
if (-not (Test-Path (Join-Path $iplug 'iPlug2.cmake'))) {
  Write-Host 'Fetching iPlug2 (git submodule)...'
  git -C $root submodule update --init external/iPlug2
  if ($LASTEXITCODE) { throw 'git submodule update failed' }
}
$deps = Join-Path $iplug 'Dependencies\IPlug'
function Get-Repo([string]$url, [string]$tag, [string]$dir) {
  $path = Join-Path $deps $dir
  if (Test-Path $path) { Remove-Item -Recurse -Force $path }
  git clone --branch $tag --single-branch --depth 1 $url $path
  if ($LASTEXITCODE) { throw "git clone $url failed" }
}
if (-not (Test-Path (Join-Path $deps 'VST3_SDK\pluginterfaces\base'))) {
  Write-Host 'VST3 SDK v3.8.1_build_84...'
  Get-Repo 'https://github.com/steinbergmedia/vst3sdk.git' 'v3.8.1_build_84' 'VST3_SDK'
  foreach ($m in 'pluginterfaces', 'base', 'public.sdk', 'cmake') {
    git -C (Join-Path $deps 'VST3_SDK') submodule update --init --depth 1 $m
    if ($LASTEXITCODE) { throw "VST3 SDK submodule $m failed" }
  }
}
if (-not (Test-Path (Join-Path $deps 'CLAP_SDK\include\clap'))) {
  Write-Host 'CLAP SDK 1.2.10...'
  Get-Repo 'https://github.com/free-audio/clap.git' '1.2.10' 'CLAP_SDK'
}
if (-not (Test-Path (Join-Path $deps 'CLAP_HELPERS\include'))) {
  Write-Host 'clap-helpers...'
  Get-Repo 'https://github.com/free-audio/clap-helpers.git' 'main' 'CLAP_HELPERS'
}
Write-Host 'SDKs ready. Next: scripts\build.ps1'
