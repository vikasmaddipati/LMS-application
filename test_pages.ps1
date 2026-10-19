$urls = @(
    "https://lms.zerosyntax.in/",
    "https://lms.zerosyntax.in/login",
    "https://lms.zerosyntax.in/register",
    "https://lms.zerosyntax.in/student",
    "https://lms.zerosyntax.in/student/profile",
    "https://lms.zerosyntax.in/instructor/profile",
    "https://lms.zerosyntax.in/parent/profile",
    "https://lms.zerosyntax.in/partner/profile",
    "https://lms.zerosyntax.in/super-admin/profile"
)

foreach ($u in $urls) {
    $code = curl.exe -k -s -o nul -w "%{http_code}" -I $u
    Write-Host "$u => $code"
}
