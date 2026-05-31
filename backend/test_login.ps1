$body = @{ username='admin'; password='admin123' }
$json = $body | ConvertTo-Json -Compress
$resp = Invoke-WebRequest -Uri 'http://localhost:4000/api/auth/login' -Method Post -ContentType 'application/json' -Body $json -SessionVariable s
$resp.Content

