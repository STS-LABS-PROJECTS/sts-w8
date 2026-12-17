# STS-W8 — STS LABS by Stereotape Syndicate
# Copyright (C) 2026 STS LABS by Stereotape Syndicate
# SPDX-License-Identifier: GPL-3.0-or-later
#
# Copies the build (build\out) into the plug-in folders: the CLAP and its STS-W8-web folder for this user, the VST3 for
# everyone (Windows asks for admin rights). Close your host first: Windows keeps a loaded plug-in locked.
#   scripts\install.ps1 [-NoVst3] [-NoClap]
param([switch]$NoVst3, [switch]$NoClap)
$ErrorActionPreference = 'Stop'
$out = Join-Path (Split-Path -Parent $PSScriptRoot) 'build\out'

if (-not $NoClap) {
  if (-not (Test-Path (Join-Path $out 'STS-W8.clap'))) { throw "No STS-W8.clap in $($out) - run scripts\build.ps1 first" }
  $dest = Join-Path $env:LOCALAPPDATA 'Programs\Common\CLAP\STS LABS'
  New-Item -ItemType Directory -Force -Path $dest | Out-Null
  Remove-Item -Recurse -Force -ErrorAction SilentlyContinue (Join-Path $dest 'STS-W8-web')
  Copy-Item -Force (Join-Path $out 'STS-W8.clap') $dest
  Copy-Item -Recurse -Force (Join-Path $out 'STS-W8-web') $dest
  Write-Host "CLAP -> $dest"
}
if (-not $NoVst3) {
  $src = Join-Path $out 'STS-W8.vst3'
  if (-not (Test-Path $src)) { throw "No STS-W8.vst3 in $($out) - run scripts\build.ps1 first" }
  $dest = Join-Path $env:CommonProgramFiles 'VST3\STS LABS'
  $cmd = "New-Item -ItemType Directory -Force -Path '$dest' | Out-Null; Remove-Item -Recurse -Force -ErrorAction SilentlyContinue '$dest\STS-W8.vst3'; Copy-Item -Recurse -Force '$src' '$dest'"
  $admin = ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
  if ($admin) { Invoke-Expression $cmd } else { Start-Process powershell -Verb RunAs -Wait -ArgumentList '-NoProfile', '-Command', $cmd }
  if (-not (Test-Path (Join-Path $dest 'STS-W8.vst3'))) { throw 'VST3 not installed (admin rights refused?)' }
  Write-Host "VST3 -> $dest"
}
