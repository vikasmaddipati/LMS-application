$files = Get-ChildItem -Path "src\app" -Recurse -Filter "*.tsx"
$endpoints = @()

foreach ($file in $files) {
    $lines = Get-Content $file.FullName
    foreach ($line in $lines) {
        if ($line -match 'api\.(get|post|put|patch|delete)\(\s*[`''"]([^`''"?$]+)') {
            $ep = $matches[2].Trim()
            if ($ep.StartsWith("/")) {
                $endpoints += [PSCustomObject]@{
                    Method = $matches[1].ToUpper()
                    Endpoint = $ep
                    File = $file.FullName.Replace((Get-Location).Path + "\", "")
                }
            }
        }
    }
}

$unique = $endpoints | Group-Object Endpoint | ForEach-Object {
    [PSCustomObject]@{
        Endpoint = $_.Name
        Methods = ($_.Group | Select-Object -ExpandProperty Method -Unique) -join ", "
        UsageCount = $_.Count
        SampleFile = $_.Group[0].File
    }
} | Sort-Object Endpoint

$unique | Format-Table -AutoSize
