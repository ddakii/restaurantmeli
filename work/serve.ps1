$env:DATABASE_URL="postgresql://meli:$(Get-Content ../../work/pgpass)@127.0.0.1:55322/postgres"
$env:SITE_URL="http://localhost:3124"
$env:MENU_ORIGIN="http://192.168.0.20:3125"
$env:ADMIN_PASSWORD=(Get-Content ../../work/testkey).Trim()
node password.mjs | ForEach-Object {$k,$v=$_ -split '='; Set-Item "env:$k" $v}
Remove-Item Env:ADMIN_PASSWORD
