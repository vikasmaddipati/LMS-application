$pages = @(
    "https://lms.zerosyntax.in/",
    "https://lms.zerosyntax.in/student/profile",
    "https://lms.zerosyntax.in/instructor/profile",
    "https://lms.zerosyntax.in/parent/profile",
    "https://lms.zerosyntax.in/partner/profile",
    "https://lms.zerosyntax.in/super-admin/profile",
    "https://lms.zerosyntax.in/admin/profile",
    "https://lms.zerosyntax.in/admin/organizations",
    "https://lms.zerosyntax.in/admin/security",
    "https://lms.zerosyntax.in/partner/invoices",
    "https://lms.zerosyntax.in/tenant-management/organizations",
    "https://lms.zerosyntax.in/login",
    "https://lms.zerosyntax.in/register",
    "https://lms.zerosyntax.in/student/courses",
    "https://lms.zerosyntax.in/instructor/courses"
)

$results = @()
foreach ($url in $pages) {
    $code = curl.exe -k -s -o nul -w "%{http_code}" -L $url
    $results += [PSCustomObject]@{
        URL = $url
        StatusCode = $code
        Status = if ($code -eq "200") { "PASS" } else { "FAIL" }
    }
}

$results | Format-Table -AutoSize
