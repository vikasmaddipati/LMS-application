$appDir = 'C:\LMS Community Learning Ecosystem\LMS-Enterprise\lms-frontend\src\app'
$files = Get-ChildItem -Path 'C:\LMS Community Learning Ecosystem\LMS-Enterprise\lms-frontend\src' -Recurse -Include *.tsx,*.jsx

$brokenLinks = @()
foreach ($f in $files) {
    $content = [System.IO.File]::ReadAllText($f.FullName)
    $regex = [regex]'href=["''](/[^"''>\s]+)["'']'
    $matches = $regex.Matches($content)
    foreach ($m in $matches) {
        $rawRoute = $m.Groups[1].Value.Split('?')[0].TrimEnd('/')
        if ($rawRoute -eq '' -or $rawRoute.StartsWith('/api') -or $rawRoute.StartsWith('/#') -or $rawRoute -like '*${*') { continue }
        
        $relative = $rawRoute.TrimStart('/')
        $p1 = Join-Path $appDir ($relative + '\page.tsx')
        $p2 = Join-Path $appDir ($relative + '\page.jsx')
        $p3 = Join-Path $appDir ($relative + '\page.js')
        
        if (!(Test-Path $p1) -and !(Test-Path $p2) -and !(Test-Path $p3)) {
            # Check dynamic segments
            $segs = $relative.Split('/')
            $current = $appDir
            $found = $true
            foreach ($s in $segs) {
                $subDirs = Get-ChildItem -Path $current -Directory -ErrorAction SilentlyContinue
                $match = $subDirs | Where-Object { $_.Name -eq $s -or $_.Name.StartsWith('[') } | Select-Object -First 1
                if ($match) {
                    $current = $match.FullName
                } else {
                    $found = $false
                    break
                }
            }
            if (!($found -and (Test-Path (Join-Path $current 'page.tsx')))) {
                $brokenLinks += [PSCustomObject]@{
                    Source = $f.FullName.Replace('C:\LMS Community Learning Ecosystem\LMS-Enterprise\lms-frontend\', '')
                    Route = $rawRoute
                }
            }
        }
    }
}

$brokenLinks | Group-Object Route | Select-Object Name, Count | Sort-Object Count -Descending | Format-Table -AutoSize
