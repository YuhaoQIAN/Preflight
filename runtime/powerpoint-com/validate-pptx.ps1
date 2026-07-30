param(
    [Parameter(Mandatory=$true)][string]$File,
    [string]$OutPrefix = "validate",
    [int]$ExportSlides = 3
)
$ErrorActionPreference = "Continue"
$base = "C:\Users\UD378ME\OneDrive - EY\Desktop\CAAIC\Preflight"
$out  = Join-Path $base ("tmp\" + $OutPrefix + ".txt")
$imgDir = Join-Path $base ("tmp\" + $OutPrefix + "_img")
if (-not (Test-Path $imgDir)) { New-Item -ItemType Directory -Force -Path $imgDir | Out-Null }

$lines = New-Object System.Collections.ArrayList
[void]$lines.Add("=== VALIDATE: $File ===")
[void]$lines.Add("File exists: $(Test-Path $File)")
if (-not (Test-Path $File)) { $lines -join "`r`n" | Out-File $out -Encoding utf8; Write-Output "MISSING FILE"; exit }

$ppt = New-Object -ComObject PowerPoint.Application
try { $ppt.DisplayAlerts = [Microsoft.Office.Interop.PowerPoint.PpAlertLevel]::ppAlertsNone } catch { try { $ppt.DisplayAlerts = 0 } catch {} }  # silent (repairs happen silently if needed)

$opened = $false
$pres = $null
try {
    $pres = $ppt.Presentations.Open($File, $true, $false, $false)
    $opened = $true
    [void]$lines.Add("OPEN: SUCCESS (no COM exception)")
    [void]$lines.Add("SlideCount: $($pres.Slides.Count)")
    [void]$lines.Add("Designs.Count: $($pres.Designs.Count)")

    $n = [Math]::Min($ExportSlides, $pres.Slides.Count)
    for ($i = 1; $i -le $n; $i++) {
        $s = $pres.Slides.Item($i)
        $layoutName = ""
        try { $layoutName = $s.CustomLayout.Name } catch { $layoutName = "(err)" }
        $titleText = ""
        try { if ($s.Shapes.HasTitle) { $titleText = $s.Shapes.Title.TextFrame.TextRange.Text } } catch {}
        [void]$lines.Add(("Slide {0}: layout='{1}' shapes={2} hasTitle={3} title='{4}'" -f $i, $layoutName, $s.Shapes.Count, $s.Shapes.HasTitle, ($titleText -replace "`r"," | ")))
        # count shapes that actually have visible text
        $textShapes = 0
        foreach ($shp in $s.Shapes) {
            try { if ($shp.HasTextFrame -and $shp.TextFrame.HasText -and $shp.TextFrame.TextRange.Text.Trim().Length -gt 0) { $textShapes++ } } catch {}
        }
        [void]$lines.Add("  shapesWithText: $textShapes")
        # export image
        try {
            $imgPath = Join-Path $imgDir ("slide" + $i + ".png")
            $s.Export($imgPath, "PNG", 960, 540)
            [void]$lines.Add("  exported: $imgPath")
        } catch { [void]$lines.Add("  export FAILED: $($_.Exception.Message)") }
    }

    # Save As + reopen check
    $saveAs = Join-Path $base ("tmp\" + $OutPrefix + "_saveas.pptx")
    try {
        $pres.SaveAs($saveAs)
        [void]$lines.Add("SAVEAS: SUCCESS -> $saveAs")
        $pres.Close()
        $pres2 = $ppt.Presentations.Open($saveAs, $true, $false, $false)
        [void]$lines.Add("REOPEN after SaveAs: SUCCESS SlideCount=$($pres2.Slides.Count)")
        $pres2.Close()
    } catch {
        [void]$lines.Add("SAVEAS/REOPEN FAILED: $($_.Exception.Message)")
    }
} catch {
    [void]$lines.Add("OPEN FAILED (COM exception): $($_.Exception.Message)")
} finally {
    if ($pres) { try { $pres.Close() } catch {} }
    $ppt.Quit()
    [System.Runtime.Interopservices.Marshal]::ReleaseComObject($ppt) | Out-Null
    [System.GC]::Collect(); [System.GC]::WaitForPendingFinalizers()
}

$lines -join "`r`n" | Out-File $out -Encoding utf8
Write-Output ("WROTE " + $out)
