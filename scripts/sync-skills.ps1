# sync-skills.ps1
# Syncs preflight-skill-pack/skills/ → .qoder/skills/ (source of truth → deployment copy)
# Usage: powershell -File scripts/sync-skills.ps1

$root = Split-Path -Parent (Split-Path -Parent $PSScriptRoot)
if (-not (Test-Path "$root\preflight-skill-pack")) { $root = Split-Path -Parent $PSScriptRoot }
if (-not (Test-Path "$root\preflight-skill-pack")) { $root = Get-Location }

$source = "$root\preflight-skill-pack\skills"
$target = "$root\.qoder\skills"

if (-not (Test-Path $source)) { Write-Error "Source not found: $source"; exit 1 }
if (-not (Test-Path $target)) { New-Item -ItemType Directory -Force -Path $target | Out-Null }

# Sync SKILL.md files
$skillDirs = Get-ChildItem $source -Directory
foreach ($dir in $skillDirs) {
    $targetDir = "$target\$($dir.Name)"
    if (-not (Test-Path $targetDir)) { New-Item -ItemType Directory -Force -Path $targetDir | Out-Null }
    $srcFile = "$($dir.FullName)\SKILL.md"
    $tgtFile = "$targetDir\SKILL.md"
    if (Test-Path $srcFile) {
        Copy-Item $srcFile $tgtFile -Force
        Write-Output "  synced $($dir.Name)/SKILL.md"
    }
}

# Sync orchestrator runtime-map.md
$rmSrc = "$source\preflight-orchestrator\runtime-map.md"
$rmTgt = "$target\preflight-orchestrator\runtime-map.md"
if (Test-Path $rmSrc) { Copy-Item $rmSrc $rmTgt -Force; Write-Output "  synced preflight-orchestrator/runtime-map.md" }

# Sync schemas → contracts
$schemaSource = "$root\preflight-skill-pack\schemas"
$contractTarget = "$target\contracts"
if (-not (Test-Path $contractTarget)) { New-Item -ItemType Directory -Force -Path $contractTarget | Out-Null }
if (Test-Path $schemaSource) {
    Get-ChildItem $schemaSource -File | ForEach-Object {
        Copy-Item $_.FullName "$contractTarget\$($_.Name)" -Force
        Write-Output "  synced schemas/$($_.Name)"
    }
}

Write-Output "`nSync complete: preflight-skill-pack/ → .qoder/skills/"
