# ============================================================================
# Build slide montages for the accessibility benchmark (brief §11.2).
# Uses System.Drawing (no external dependency).
#   - One montage per theme: 3 columns x 2 rows of the 6 exported slides.
#   - One combined Light-vs-Dark comparison montage (2 columns x 6 rows).
# ============================================================================
$ErrorActionPreference = "Stop"
Add-Type -AssemblyName System.Drawing

$base = "C:\Users\UD378ME\OneDrive - EY\Desktop\CAAIC\Preflight"
$outDir = Join-Path $base "generated\benchmark"

# slide PNGs are exported at 1280x720
$cellW = 640
$cellH = 360
$labelH = 34
$gap = 12

function New-ThemeMontage($themeName, $imgDir, $outPath) {
    $cols = 3
    $rows = 2
    $canvasW = $gap + $cols * ($cellW + $gap)
    $canvasH = $gap + $rows * ($cellH + $labelH + $gap)

    $bmp = New-Object System.Drawing.Bitmap $canvasW, $canvasH
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $g.Clear([System.Drawing.Color]::FromArgb(24, 24, 30))

    $labelFont = New-Object System.Drawing.Font("Segoe UI", 13, [System.Drawing.FontStyle]::Bold)
    $labelBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 230, 0))
    $sf = New-Object System.Drawing.StringFormat
    $sf.Alignment = [System.Drawing.StringAlignment]::Near
    $sf.LineAlignment = [System.Drawing.StringAlignment]::Center

    for ($i = 0; $i -lt 6; $i++) {
        $r = [Math]::Floor($i / $cols)
        $c = $i % $cols
        $x = $gap + $c * ($cellW + $gap)
        $y = $gap + $r * ($cellH + $labelH + $gap)

        $png = Join-Path $imgDir ("slide-" + ($i + 1) + ".png")
        if (Test-Path $png) {
            $src = [System.Drawing.Image]::FromFile($png)
            $g.DrawImage($src, $x, $y, $cellW, $cellH)
            $src.Dispose()
        } else {
            $g.DrawRectangle([System.Drawing.Pens]::Red, $x, $y, $cellW, $cellH)
        }

        $label = ("S" + ($i + 1))
        $labelRect = New-Object System.Drawing.RectangleF($x, ($y + $cellH), $cellW, $labelH)
        $g.DrawString($label, $labelFont, $labelBrush, $labelRect, $sf)
    }

    $bmp.Save($outPath, [System.Drawing.Imaging.ImageFormat]::Png)
    $g.Dispose(); $bmp.Dispose()
    $labelFont.Dispose(); $labelBrush.Dispose(); $sf.Dispose()
    Write-Output ("WROTE " + $outPath)
}

function New-ComparisonMontage($outPath) {
    # 2 columns (Light | Dark) x 6 rows
    $cols = 2
    $rows = 6
    $headerH = 40
    $canvasW = $gap + $cols * ($cellW + $gap)
    $canvasH = $headerH + $gap + $rows * ($cellH + $labelH + $gap)

    $bmp = New-Object System.Drawing.Bitmap $canvasW, $canvasH
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $g.Clear([System.Drawing.Color]::FromArgb(24, 24, 30))

    $headFont = New-Object System.Drawing.Font("Segoe UI", 16, [System.Drawing.FontStyle]::Bold)
    $labelFont = New-Object System.Drawing.Font("Segoe UI", 12, [System.Drawing.FontStyle]::Bold)
    $yellowBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 230, 0))
    $whiteBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::White)
    $sf = New-Object System.Drawing.StringFormat
    $sf.Alignment = [System.Drawing.StringAlignment]::Center
    $sf.LineAlignment = [System.Drawing.StringAlignment]::Center

    $themes = @(
        @{ Name = "LIGHT"; Dir = (Join-Path $base "tmp\accessibility-benchmark-light_img") },
        @{ Name = "DARK";  Dir = (Join-Path $base "tmp\accessibility-benchmark-dark_img") }
    )

    # column headers
    for ($c = 0; $c -lt $cols; $c++) {
        $x = $gap + $c * ($cellW + $gap)
        $headRect = New-Object System.Drawing.RectangleF($x, 0, $cellW, $headerH)
        $g.DrawString($themes[$c].Name, $headFont, $yellowBrush, $headRect, $sf)
    }

    for ($i = 0; $i -lt 6; $i++) {
        $y = $headerH + $gap + $i * ($cellH + $labelH + $gap)
        for ($c = 0; $c -lt $cols; $c++) {
            $x = $gap + $c * ($cellW + $gap)
            $png = Join-Path $themes[$c].Dir ("slide-" + ($i + 1) + ".png")
            if (Test-Path $png) {
                $src = [System.Drawing.Image]::FromFile($png)
                $g.DrawImage($src, $x, $y, $cellW, $cellH)
                $src.Dispose()
            }
            $label = ("S" + ($i + 1))
            $labelRect = New-Object System.Drawing.RectangleF($x, ($y + $cellH), $cellW, $labelH)
            $g.DrawString($label, $labelFont, $whiteBrush, $labelRect, $sf)
        }
    }

    $bmp.Save($outPath, [System.Drawing.Imaging.ImageFormat]::Png)
    $g.Dispose(); $bmp.Dispose()
    $headFont.Dispose(); $labelFont.Dispose(); $yellowBrush.Dispose(); $whiteBrush.Dispose(); $sf.Dispose()
    Write-Output ("WROTE " + $outPath)
}

New-ThemeMontage "dark" (Join-Path $base "tmp\accessibility-benchmark-dark_img") (Join-Path $outDir "accessibility-benchmark-montage-dark.png")
New-ThemeMontage "light" (Join-Path $base "tmp\accessibility-benchmark-light_img") (Join-Path $outDir "accessibility-benchmark-montage-light.png")
New-ComparisonMontage (Join-Path $outDir "accessibility-benchmark-montage-comparison.png")
Write-Output "MONTAGE COMPLETE"
