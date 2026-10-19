$lines = Get-Content 'C:\Users\vikas\.gemini\antigravity\brain\c569dbc6-20ca-4526-978b-d477c953c556\.system_generated\logs\transcript.jsonl'
$matches = $lines | Where-Object { $_ -match '"step_index":(105[5-9]|106[0-5])' }
foreach ($m in $matches) {
    $obj = $m | ConvertFrom-Json
    $th = if ($obj.thinking) { $obj.thinking.Substring(0, [Math]::Min(150, $obj.thinking.Length)) } else { "" }
    Write-Host "Step $($obj.step_index) [$($obj.source)/$($obj.type)]: $th"
    if ($obj.tool_calls) {
        foreach ($tc in $obj.tool_calls) {
            Write-Host "   Tool: $($tc.name) -> $($tc.args | ConvertTo-Json -Compress)"
        }
    }
    if ($obj.content) {
        Write-Host "   Content: $($obj.content.Substring(0, [Math]::Min(150, $obj.content.Length)))"
    }
}
