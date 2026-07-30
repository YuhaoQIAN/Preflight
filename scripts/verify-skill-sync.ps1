# verify-skill-sync.ps1
# Verifies .qoder/skills/ matches preflight-skill-pack/skills/ (detects divergence)
# Usage: powershell -File scripts/verify-skill-sync.ps1
# Exit code 0 = in sync, 1 = divergence detected

$root = Split-Path -Parent (Split-Path -Parent $PSScriptRoot)
if (-not (Test-Path "$root\preflight-skill-pack")) { $root = Split-Path -Parent $PSScriptRoot }
if (-not (Test-Path "$root\preflight-skill-pack")) { $root = Get-Location }

$source = "$root\preflight-skill-pack\skills"
$target = "$root\.qoder\skills"
$errors = 0

Write-Output "=== Skill Sync Verification ==="
Write-Output "  Source: preflight-skill-pack/skills/"
Write-Output "  Target: .qoder/skills/"
Write-Output ""

# Check each skill SKILL.md
$skillDirs = Get-ChildItem $source -Directory
foreach ($dir in $skillDirs) {
    $srcFile = "$($dir.FullName)\SKILL.md"
    $tgtFile = "$target\$($dir.Name)\SKILL.md"
    if (-not (Test-Path $tgtFile)) {
        Write-Output "  MISSING: $($dir.Name)/SKILL.md not in .qoder/skills/"
        $errors++
        continue
    }
    $srcHash = (Get-FileHash $srcFile -Algorithm SHA256).Hash
    $tgtHash = (Get-FileHash $tgtFile -Algorithm SHA256).Hash
    if ($srcHash -ne $tgtHash) {
        Write-Output "  DIVERGED: $($dir.Name)/SKILL.md differs from source"
        $errors++
    } else {
        Write-Output "  OK: $($dir.Name)/SKILL.md"
    }
}

# Check runtime-map.md
$rmSrc = "$source\preflight-orchestrator\runtime-map.md"
$rmTgt = "$target\preflight-orchestrator\runtime-map.md"
if ((Test-Path $rmSrc) -and (Test-Path $rmTgt)) {
    $srcHash = (Get-FileHash $rmSrc -Algorithm SHA256).Hash
    $tgtHash = (Get-FileHash $rmTgt -Algorithm SHA256).Hash
    if ($srcHash -ne $tgtHash) { Write-Output "  DIVERGED: runtime-map.md"; $errors++ }
    else { Write-Output "  OK: runtime-map.md" }
}

# Check schemas
$schemaSource = "$root\preflight-skill-pack\schemas"
$contractTarget = "$target\contracts"
if (Test-Path $schemaSource) {
    Get-ChildItem $schemaSource -File | ForEach-Object {
        $tgtFile = "$contractTarget\$($_.Name)"
        if (-not (Test-Path $tgtFile)) {
            Write-Output "  MISSING: contracts/$($_.Name)"
            $errors++
        } else {
            $srcHash = (Get-FileHash $_.FullName -Algorithm SHA256).Hash
            $tgtHash = (Get-FileHash $tgtFile -Algorithm SHA256).Hash
            if ($srcHash -ne $tgtHash) { Write-Output "  DIVERGED: contracts/$($_.Name)"; $errors++ }
            else { Write-Output "  OK: contracts/$($_.Name)" }
        }
    }
}

Write-Output ""
if ($errors -eq 0) {
    Write-Output "RESULT: PASS — .qoder/skills/ is in sync with source of truth"
    exit 0
} else {
    Write-Output "RESULT: FAIL — $errors divergence(s) detected. Run: powershell -File scripts/sync-skills.ps1"
    exit 1
}
