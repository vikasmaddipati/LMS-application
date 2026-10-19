$extra = @(
  'https://lms.zerosyntax.in/admin/dashboard',
  'https://lms.zerosyntax.in/parent/dashboard',
  'https://lms.zerosyntax.in/partner/dashboard',
  'https://lms.zerosyntax.in/super-admin/dashboard',
  'https://lms.zerosyntax.in/tenant-management/billing',
  'https://lms.zerosyntax.in/tenant-management/reports',
  'https://lms.zerosyntax.in/tenant-management/settings',
  'https://lms.zerosyntax.in/student/analytics',
  'https://lms.zerosyntax.in/instructor/analytics'
)
$results = @()
foreach ($u in $extra) {
  $c = curl.exe -k -s -o nul -w '%{http_code}' -L $u
  $results += [PSCustomObject]@{ URL = $u; Status = $c }
}
$results | Format-Table -AutoSize
