$env:DATABASE_URL="postgresql://meli:$(Get-Content ../../work/pgpass)@127.0.0.1:55322/postgres"
$env:SITE_URL="http://localhost:3124"
$env:ADMIN_PASSWORD=[guid]::NewGuid().ToString()
$env:ADMIN_PASSWORD | Set-Content ../../work/testkey
node password.mjs | ForEach-Object {$k,$v=$_ -split '='; Set-Item "env:$k" $v}
