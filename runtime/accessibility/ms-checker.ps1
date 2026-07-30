# ============================================================================
# Invoke the REAL Microsoft Accessibility Checker (Review > Check Accessibility)
# via CommandBars.ExecuteMso, then read the Accessibility task pane with UI
# Automation to capture its verdict. Bounded + defensive so it cannot hang.
# ============================================================================
$ErrorActionPreference = "Continue"
$base = "C:\Users\UD378ME\OneDrive - EY\Desktop\CAAIC\Preflight"
$log = Join-Path $base "tmp\benchmark-v2-mschecker.txt"
$lines = New-Object System.Collections.ArrayList

Add-Type -AssemblyName UIAutomationClient
Add-Type -AssemblyName UIAutomationTypes

function Read-AccessibilityPane {
    # Walk the PowerPoint main window's automation tree and collect text from
    # the Accessibility task pane. Returns an array of strings.
    $out = @()
    try {
        $root = [System.Windows.Automation.AutomationElement]::RootElement
        $cond = New-Object System.Windows.Automation.PropertyCondition(
            [System.Windows.Automation.AutomationElement]::NameProperty, "PowerPoint")
        # find any window whose name contains PowerPoint
        $all = $root.FindAll([System.Windows.Automation.TreeScope]::Children,
            [System.Windows.Automation.Condition]::TrueCondition)
        $pptWin = $null
        foreach ($el in $all) {
            try {
                if ($el.Current.Name -like "*PowerPoint*" -or $el.Current.Name -like "*accessibility-benchmark*") { $pptWin = $el; break }
            } catch {}
        }
        if ($null -eq $pptWin) { return ,@("PPT-WINDOW-NOT-FOUND") }
        # depth-first collect of text-bearing elements (bounded)
        $visited = 0
        $stack = New-Object System.Collections.Stack
        $stack.Push($pptWin)
        while ($stack.Count -gt 0 -and $visited -lt 4000) {
            $el = $stack.Pop(); $visited++
            try {
                $name = $el.Current.Name
                $ctrl = $el.Current.ControlType.ProgrammaticName
                if ($name -ne "" -and $null -ne $name) {
                    $out += ("[" + $ctrl.Substring($ctrl.LastIndexOf('.') + 1) + "] " + $name)
                }
            } catch {}
            try {
                $kids = $el.FindAll([System.Windows.Automation.TreeScope]::Children,
                    [System.Windows.Automation.Condition]::TrueCondition)
                foreach ($k in $kids) { $stack.Push($k) }
            } catch {}
        }
    } catch { $out += ("UIA-ERROR: " + $_.Exception.Message) }
    return ,$out
}

$ppt = New-Object -ComObject PowerPoint.Application
try { $ppt.DisplayAlerts = [Microsoft.Office.Interop.PowerPoint.PpAlertLevel]::ppAlertsNone } catch {}
try { $ppt.Visible = [Microsoft.Office.Core.MsoTriState]::msoTrue } catch {}

try {
    foreach ($deck in @("accessibility-benchmark-dark", "accessibility-benchmark-light")) {
        $p = Join-Path $base ("generated\benchmark\" + $deck + ".pptx")
        $pres = $ppt.Presentations.Open($p, $false, $false, $true)   # ReadOnly=False, WithWindow=True
        [void]$lines.Add("=== DECK: $deck ===")
        [void]$lines.Add("OPENED (visible)")
        Start-Sleep -Seconds 2

        # Try to launch the built-in Accessibility Checker.
        $launched = $false
        foreach ($cmd in @("AccessibilityChecker", "CheckAccessibility", "AccessibilityCheckerDialog")) {
            try {
                $ppt.CommandBars.ExecuteMso($cmd)
                $launched = $true
                [void]$lines.Add("ExecuteMso('$cmd') -> OK")
                break
            } catch {
                [void]$lines.Add("ExecuteMso('$cmd') -> FAILED: $($_.Exception.Message)")
            }
        }
        if ($launched) {
            Start-Sleep -Seconds 6   # let the checker run + pane populate
            $texts = Read-AccessibilityPane
            [void]$lines.Add("--- UIA capture ($($texts.Count) nodes) ---")
            # keep only lines that look like checker output (filter noise)
            $interesting = $texts | Where-Object {
                $_ -match "issue|issues|Alt|title|contrast|reading|order|hyperlink|subtitle|Structure|Access|Media|Illustration|Table|Color"
            }
            foreach ($t in $interesting) { [void]$lines.Add("  $t") }
            if ($interesting.Count -eq 0) {
                [void]$lines.Add("  (no checker-specific text captured; dumping first 60 raw nodes)")
                for ($i = 0; $i -lt [Math]::Min(60, $texts.Count); $i++) { [void]$lines.Add("  " + $texts[$i]) }
            }
        } else {
            [void]$lines.Add("CHECKER LAUNCH FAILED for all candidate Mso commands")
        }

        $pres.Close()
        Start-Sleep -Seconds 1
    }
    [void]$lines.Add("DONE")
} catch {
    [void]$lines.Add("ERROR: $($_.Exception.Message)")
} finally {
    try { $ppt.Quit() } catch {}
    [System.Runtime.Interopservices.Marshal]::ReleaseComObject($ppt) | Out-Null
    [System.GC]::Collect(); [System.GC]::WaitForPendingFinalizers()
}

$lines -join "`r`n" | Out-File $log -Encoding utf8
Write-Output ("WROTE " + $log)
