[CmdletBinding()]
param([switch]$RestartExisting)

$ErrorActionPreference = 'Stop'
$utf8 = [System.Text.UTF8Encoding]::new($false)
[Console]::InputEncoding = $utf8
[Console]::OutputEncoding = $utf8
$OutputEncoding = $utf8

$vendor = Join-Path (Split-Path -Parent $PSScriptRoot) 'vendor\dreamskin\scripts'
. (Join-Path $vendor 'common-windows.ps1')
. (Join-Path $vendor 'theme-windows.ps1')

$root = Join-Path $env:LOCALAPPDATA 'CodexDreamSkin'
$token = [guid]::NewGuid().ToString('N')
$resultPath = Get-DreamSkinStartResultPath -StateRoot $root -Token $token
$startError = $null
try {
  try {
    & (Join-Path $PSScriptRoot 'ensure-node.ps1') -Quiet
    & (Join-Path $vendor 'start-dream-skin.ps1') -Port 9335 -ResultToken $token -RestartExisting:$RestartExisting | Out-Null
  } catch {
    $startError = $_.Exception.Message
  }

  $result = $null
  if (Test-Path -LiteralPath $resultPath -PathType Leaf) {
    $result = Read-DreamSkinStartResult -StateRoot $root -Token $token
  }
  $restartMessage = 'Codex is open without a verified Dream Skin CDP endpoint. Close it first or explicitly use -RestartExisting.'
  $outcome = 'failure'
  $category = 'internal-start-failure'
  if ($null -ne $result) {
    $category = $result.category
    if ($result.outcome -ceq 'success' -and $null -eq $startError) { $outcome = 'success' }
  }
  if (-not $RestartExisting -and $startError -ceq $restartMessage) { $category = 'restart-required' }
  [Console]::Out.WriteLine(([ordered]@{
    outcome = $outcome
    category = $category
    detail = $startError
  } | ConvertTo-Json -Compress))
} finally {
  if (Test-Path -LiteralPath $resultPath -PathType Leaf) {
    Remove-Item -LiteralPath $resultPath -Force -ErrorAction SilentlyContinue
  }
}
