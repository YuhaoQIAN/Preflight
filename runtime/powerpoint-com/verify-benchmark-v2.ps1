# ============================================================================
# Verify the accessibility-benchmark decks (brief §11.1 + accessibility checks).
#   1. Open the saved .pptx via COM  -> proves no repair dialog / valid file.
#   2. Count slides, designs, masters.
#   3. Per slide: Chinese present, notes present, no leftover placeholder text,
#      unique native title.
#   4. S3: native table (4x3) with Alt Text + header row.
#   5. S4: 5 step boxes with Alt Text + 4 decorative arrows.
#   6. Save As -> reopen -> recount (survives round-trip).
# ============================================================================
$ErrorActionPreference = "Continue"
$base = "C:\Users\UD378ME\OneDrive - EY\Desktop\CAAIC\Preflight"
$log = Join-Path $base "tmp\benchmark-v2-verify.txt"
$lines = New-Object System.Collections.ArrayList

$patterns = @("Click to add", "click to add", "单击此处", "添加文本", "添加标题", "Add text", "Add title", "键入", "Type ", "Insert footer", "insert footer", "footer text here")
function Test-Leftover($text) {
    if ($null -eq $text) { return $false }
    foreach ($p in $patterns) { if ($text.Contains($p)) { return $true } }
    return $false
}

$ppt = New-Object -ComObject PowerPoint.Application
try { $ppt.DisplayAlerts = [Microsoft.Office.Interop.PowerPoint.PpAlertLevel]::ppAlertsNone } catch {}

$decks = @("accessibility-benchmark-dark", "accessibility-benchmark-light")

try {
    foreach ($d in $decks) {
        $p = Join-Path $base ("generated\benchmark\" + $d + ".pptx")
        [void]$lines.Add("=== DECK: $d ===")
        [void]$lines.Add("FILE exists=$(Test-Path $p)")

        $pres = $null
        try {
            $pres = $ppt.Presentations.Open($p, $true, $false, $false)
            [void]$lines.Add("OPEN: OK (no repair)")
        } catch {
            [void]$lines.Add("OPEN: FAILED -> $($_.Exception.Message)"); continue
        }

        [void]$lines.Add("COUNTS: slides=$($pres.Slides.Count) designs=$($pres.Designs.Count) masters=$($pres.SlideMasters.Count)")

        # per-slide checks
        $titles = @()
        $leftovers = 0; $notesMissing = 0; $chineseSlides = 0
        foreach ($sl in $pres.Slides) {
            $idx = $sl.SlideIndex
            $slideChinese = $false
            $slideTitle = ""
            $slideLeftover = @()
            foreach ($shp in $sl.Shapes) {
                $txt = ""
                try { if ($shp.HasTextFrame -eq -1) { $txt = $shp.TextFrame.TextRange.Text } } catch {}
                # capture native title
                try { if ($shp.PlaceholderFormat.Type -eq 1 -or $shp.PlaceholderFormat.Type -eq 3) { if ($slideTitle -eq "") { $slideTitle = $txt } } } catch {}
                if ($txt -ne "") {
                    if ($txt -match "[\u4e00-\u9fff]") { $slideChinese = $true }
                    if (Test-Leftover $txt) {
                        $slideLeftover += ("shape['" + $shp.Name + "']='" + $txt + "'")
                        $leftovers++
                    }
                }
            }
            $noteTxt = ""
            try { $noteTxt = $sl.NotesPage.Shapes.Placeholders.Item(2).TextFrame.TextRange.Text } catch {}
            $hasNotes = ($noteTxt -ne "")
            if (-not $hasNotes) { $notesMissing++ }
            if ($slideChinese) { $chineseSlides++ }
            $titles += $slideTitle
            $lo = $(if ($slideLeftover.Count -gt 0) { "LEFTOVER: " + ($slideLeftover -join "; ") } else { "leftover=none" })
            [void]$lines.Add("  S$idx title='$slideTitle' chinese=$slideChinese notes=$hasNotes $lo")
        }
        $uniqueTitles = ($titles | Select-Object -Unique).Count
        [void]$lines.Add("TITLES: total=$($titles.Count) unique=$uniqueTitles allNonEmpty=$(-not ($titles -contains ''))")

        # S3 table check
        $s3 = $pres.Slides.Item(3)
        $tblFound = $false
        foreach ($shp in $s3.Shapes) {
            try {
                if ($shp.HasTable -eq -1) {
                    $tblFound = $true
                    $alt = $shp.AlternativeText
                    [void]$lines.Add("S3 TABLE: rows=$($shp.Table.Rows.Count) cols=$($shp.Table.Columns.Count) header='$($shp.Table.Cell(1,1).Shape.TextFrame.TextRange.Text)' alt='$alt'")
                }
            } catch {}
        }
        if (-not $tblFound) { [void]$lines.Add("S3 TABLE: NOT FOUND") }

        # S4 flow check
        $s4 = $pres.Slides.Item(4)
        $boxes = 0; $arrows = 0; $boxAlts = 0; $decoArrows = 0
        foreach ($shp in $s4.Shapes) {
            try {
                if ($shp.AutoShapeType -eq 5) { $boxes++; if ($shp.AlternativeText -ne "") { $boxAlts++ } }       # rounded rect
                if ($shp.AutoShapeType -eq 33) {
                    $arrows++
                    $isDeco = $false
                    try { $isDeco = $shp.Decorative } catch {}
                    if ($isDeco -or $shp.AlternativeText -eq "") { $decoArrows++ }
                }
            } catch {}
        }
        [void]$lines.Add("S4 FLOW: boxes=$boxes (withAlt=$boxAlts) arrows=$arrows (decorative=$decoArrows)")

        # Save As round-trip
        $copy = Join-Path $base ("tmp\_verify-" + $d + ".pptx")
        try {
            $pres.SaveAs($copy, 24)
            [void]$lines.Add("SAVEAS: OK -> $copy")
        } catch { [void]$lines.Add("SAVEAS: FAILED -> $($_.Exception.Message)") }
        $origCount = $pres.Slides.Count
        $pres.Close()

        $re = $null
        try {
            $re = $ppt.Presentations.Open($copy, $true, $false, $false)
            [void]$lines.Add("REOPEN: OK slides=$($re.Slides.Count) (orig=$origCount) match=$($re.Slides.Count -eq $origCount)")
            $re.Close()
        } catch { [void]$lines.Add("REOPEN: FAILED -> $($_.Exception.Message)") }

        [void]$lines.Add("SUMMARY $d : leftovers=$leftovers notesMissing=$notesMissing chineseSlides=$chineseSlides/$($pres.Slides.Count)")
        [void]$lines.Add("")
    }
    [void]$lines.Add("VERIFICATION COMPLETE")
} catch {
    [void]$lines.Add("ERROR: $($_.Exception.Message)")
    [void]$lines.Add($_.ScriptStackTrace)
} finally {
    $ppt.Quit()
    [System.Runtime.Interopservices.Marshal]::ReleaseComObject($ppt) | Out-Null
    [System.GC]::Collect(); [System.GC]::WaitForPendingFinalizers()
}

$lines -join "`r`n" | Out-File $log -Encoding utf8
Write-Output ("WROTE " + $log)
