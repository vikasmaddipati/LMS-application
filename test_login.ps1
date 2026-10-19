$body = @{
    email = "student@1.com"
    password = "password123"
    tenantId = "global-university"
} | ConvertTo-Json

try {
    $res = Invoke-RestMethod -Uri "https://api.lms.zerosyntax.in/auth/login" -Method POST -Body $body -ContentType "application/json"
    $res | ConvertTo-Json -Depth 5
} catch {
    Write-Host "Error status code: " $_.Exception.Response.StatusCode.value__
    $stream = $_.Exception.Response.GetResponseStream()
    $reader = New-Object System.IO.StreamReader($stream)
    $respBody = $reader.ReadToEnd()
    Write-Host "Response body: " $respBody
}
