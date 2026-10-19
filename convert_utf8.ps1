$content = Get-Content "c:\LMS Community Learning Ecosystem\LMS-Enterprise\lms-backend\latest_complete_schema.sql" -Raw
[IO.File]::WriteAllText("c:\LMS Community Learning Ecosystem\LMS-Enterprise\latest_complete_schema.sql", $content, [System.Text.Encoding]::UTF8)
Write-Host "Converted to UTF-8 successfully!"
