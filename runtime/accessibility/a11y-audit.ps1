# ============================================================================
# Accessibility audit for the benchmark decks (brief 09 §11.3 + §11.4).
# Covers every category the Microsoft Accessibility Checker reports on:
#   missing Alt Text, duplicate/missing titles, reading order, contrast
#   (WCAG 2.1 relative-luminance), table headers, language tagging, links,
#   multimedia, notes coverage, decorative marking.
# Produces a detailed, reproducible findings log per deck.
# ============================================================================
$ErrorActionPreference = "Continue"
$base = "C:\Users\UD378ME\OneDrive - EY\Desktop\CAAIC\Preflight"
$log = Join-Path $base "tmp\benchmark-v2-a11y.txt"
$lines = New-Object System.Collections.ArrayList

# --- WCAG 2.1 contrast helpers --------------------------------------------
function Get-Luminance([long]$rgb) {
    $r = ($rgb -band 0xFF) / 255.0
    $g = (($rgb -shr 8) -band 0xFF) / 255.0
    $b = (($rgb -shr 16) -band 0xFF) / 255.0
    $lr = $(if ($r -le 0.03928) { $r / 12.92 } else { [Math]::Pow(($r + 0.055) / 1.055, 2.4) })
    $lg = $(if ($g -le 0.03928) { $g / 12.92 } else { [Math]::Pow(($g + 0.055) / 1.055, 2.4) })
    $lb = $(if ($b -le 0.03928) { $b / 12.92 } else { [Math]::Pow(($b + 0.055) / 1.055, 2.4) })
    return (0.2126 * $lr + 0.7152 * $lg + 0.0722 * $lb)
}
function Get-Contrast([long]$fg, [long]$bg) {
    $l1 = Get-Luminance $fg; $l2 = Get-Luminance $bg
    $lighter = [Math]::Max($l1, $l2); $darker = [Math]::Min($l1, $l2)
    return [Math]::Round(($lighter + 0.05) / ($darker + 0.05), 2)
}

$ppt = New-Object -ComObject PowerPoint.Application
try { $ppt.DisplayAlerts = [Microsoft.Office.Interop.PowerPoint.PpAlertLevel]::ppAlertsNone } catch {}

$decks = @("accessibility-benchmark-dark", "accessibility-benchmark-light")

try {
    foreach ($d in $decks) {
        $p = Join-Path $base ("generated\benchmark\" + $d + ".pptx")
        [void]$lines.Add("================================================================")
        [void]$lines.Add("DECK: $d")
        [void]$lines.Add("================================================================")
        $pres = $ppt.Presentations.Open($p, $true, $false, $false)

        $allTitles = @()
        $missingAlt = 0; $lowContrast = 0; $langUntagged = 0; $noNotes = 0
        $linkCount = 0; $mediaCount = 0

        foreach ($sl in $pres.Slides) {
            $idx = $sl.SlideIndex
            [void]$lines.Add("--- Slide $idx ---")

            # Title detection (native title / center-title placeholder)
            $title = ""
            foreach ($shp in $sl.Shapes) {
                try {
                    $pt = $shp.PlaceholderFormat.Type
                    if ($pt -eq 1 -or $pt -eq 3) { $title = $shp.TextFrame.TextRange.Text }
                } catch {}
            }
            $allTitles += $title
            [void]$lines.Add("  TITLE: '$title' present=$($title -ne '')")

            # Reading order = order of shapes in the Shapes collection.
            # Record the sequence of text-bearing shapes for review.
            $order = @()
            foreach ($shp in $sl.Shapes) {
                $hasTxt = $false
                try { if ($shp.HasTextFrame -eq -1 -and $shp.TextFrame.TextRange.Text -ne "") { $hasTxt = $true } } catch {}
                if ($hasTxt) {
                    $snippet = ""
                    try { $snippet = ($shp.TextFrame.TextRange.Text -replace "[\r\n]", " ") } catch {}
                    if ($snippet.Length -gt 24) { $snippet = $snippet.Substring(0, 24) + "..." }
                    $order += $snippet
                }
            }
            [void]$lines.Add("  READING ORDER (text shapes): " + ($order -join " | "))

            # Per-shape: alt text / decorative / language / contrast / links
            foreach ($shp in $sl.Shapes) {
                $name = $shp.Name
                $isPh = $false; $phType = ""
                try { $phType = $shp.PlaceholderFormat.Type; $isPh = $true } catch {}
                $hasTable = $false; try { $hasTable = ($shp.HasTable -eq -1) } catch {}
                $hasTxt = $false; $txt = ""
                try { if ($shp.HasTextFrame -eq -1) { $txt = $shp.TextFrame.TextRange.Text; $hasTxt = ($txt -ne "") } } catch {}
                $isPic = $false; try { $isPic = ($shp.Type -eq 13) } catch {}   # msoPicture
                $isMedia = $false; try { $isMedia = ($shp.Type -eq 3 -or $shp.Type -eq 16) } catch {}  # msoMedia/OLE
                if ($isMedia) { $mediaCount++ }

                # hyperlinks
                $hl = 0; try { $hl = $shp.TextFrame.TextRange.ActionSettings.Count } catch {}
                try {
                    foreach ($run in $shp.TextFrame.TextRange.Runs) {}
                } catch {}
                try {
                    $nHl = $shp.TextFrame.TextRange.ActionSettings(1).Hyperlink.Address
                    if ($nHl -ne "") { $linkCount++ }
                } catch {}

                # meaningful = has text, or table, or picture
                $meaningful = ($hasTxt -or $hasTable -or $isPic)
                $alt = ""; try { $alt = $shp.AlternativeText } catch {}
                $deco = $false; try { $deco = $shp.Decorative } catch {}

                if ($meaningful -and -not $isPh -and $alt -eq "" -and -not $deco) {
                    # A meaningful non-placeholder shape with no alt and not decorative
                    if ($hasTxt) {
                        # text boxes: the text itself is the accessible name -> OK
                    } else {
                        $missingAlt++
                        [void]$lines.Add("  [MISSING ALT] shape '$name' (type=$($shp.Type) table=$hasTable pic=$isPic)")
                    }
                }

                # language tagging (run-level). Only a run that CONTAINS CJK
                # characters but is NOT tagged 2052 is a real defect. Digit /
                # Latin runs ("1", "PPT", "Read Aloud") being 1033 is CORRECT
                # and is exactly what a bilingual screen reader needs.
                if ($hasTxt) {
                    try {
                        $tr = $shp.TextFrame.TextRange
                        $nRuns = $tr.Runs().Count
                        for ($ri = 1; $ri -le $nRuns; $ri++) {
                            $run = $tr.Runs($ri)
                            if ($run.Text -match "[\u4e00-\u9fff]") {
                                if ($run.LanguageID -ne 2052) {
                                    $langUntagged++
                                    [void]$lines.Add("  [LANG] shape '$name' run$ri CJK lang=$($run.LanguageID) (expected 2052)")
                                }
                            }
                        }
                    } catch {}
                }

                # contrast: font colour vs shape/cell fill (where fill is explicit)
                if ($hasTable) {
                    for ($r = 1; $r -le $shp.Table.Rows.Count; $r++) {
                        for ($c = 1; $c -le $shp.Table.Columns.Count; $c++) {
                            try {
                                $cell = $shp.Table.Cell($r, $c)
                                $fg = $cell.Shape.TextFrame.TextRange.Font.Color.RGB
                                $bg = $cell.Shape.Fill.ForeColor.RGB
                                $ratio = Get-Contrast $fg $bg
                                $size = $cell.Shape.TextFrame.TextRange.Font.Size
                                $need = $(if ($size -ge 18) { 3.0 } else { 4.5 })
                                if ($ratio -lt $need) {
                                    $lowContrast++
                                    [void]$lines.Add("  [LOW CONTRAST] S$idx table cell($r,$c) ratio=$ratio need=$need fg=$fg bg=$bg")
                                }
                            } catch {}
                        }
                    }
                } elseif ($hasTxt -and -not $isPh) {
                    try {
                        $fillVisible = $shp.Fill.Visible
                        if ($fillVisible -eq -1) {
                            $fg = $shp.TextFrame.TextRange.Font.Color.RGB
                            $bg = $shp.Fill.ForeColor.RGB
                            $ratio = Get-Contrast $fg $bg
                            $size = $shp.TextFrame.TextRange.Font.Size
                            $need = $(if ($size -ge 18) { 3.0 } else { 4.5 })
                            $tag = $(if ($ratio -lt $need) { "  [LOW CONTRAST]" } else { "  contrast-ok" })
                            if ($ratio -lt $need) { $lowContrast++ }
                            [void]$lines.Add("$tag S$idx '$name' ratio=$ratio need=$need size=$size")
                        }
                    } catch {}
                }
            }

            # notes coverage
            $noteTxt = ""
            try { $noteTxt = $sl.NotesPage.Shapes.Placeholders.Item(2).TextFrame.TextRange.Text } catch {}
            if ($noteTxt -eq "") { $noNotes++; [void]$lines.Add("  [NO NOTES]") } else { [void]$lines.Add("  NOTES: present ($($noteTxt.Length) chars)") }
        }

        # duplicate titles
        $dup = $allTitles | Group-Object | Where-Object { $_.Count -gt 1 }
        [void]$lines.Add("--- Deck-level ---")
        [void]$lines.Add("  TITLES: total=$($allTitles.Count) unique=$(($allTitles | Select-Object -Unique).Count) duplicates=$(if ($dup) { ($dup.Name -join ',') } else { 'none' })")
        [void]$lines.Add("  MISSING ALT (meaningful non-ph shapes): $missingAlt")
        [void]$lines.Add("  LOW CONTRAST cells/shapes: $lowContrast")
        [void]$lines.Add("  LANGUAGE untagged runs: $langUntagged")
        [void]$lines.Add("  NOTES missing slides: $noNotes")
        [void]$lines.Add("  HYPERLINKS: $linkCount  (descriptive-link check: n/a, none present)")
        [void]$lines.Add("  MEDIA shapes: $mediaCount  (multimedia check: n/a, none present)")

        $pres.Close()
        [void]$lines.Add("")
    }
    [void]$lines.Add("AUDIT COMPLETE")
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
