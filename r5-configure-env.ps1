$ErrorActionPreference = 'Stop'

# Configuración exclusiva del Backend R5.
# Este script no se ejecuta automáticamente y nunca imprime secretos.
$stage = 'preflight'
$backend = Join-Path $PSScriptRoot 'Backend'
$envFile = Join-Path $backend '.env'
$exampleFile = Join-Path $backend '.env.example'
$envTsFile = Join-Path $backend 'src\config\env.ts'
$gitIgnoreFile = Join-Path $backend '.gitignore'
$securePassword = $null
$plainPassword = $null
$dotenvPassword = $null
$expectedHash = $null
$hashEnvName = 'R5_DOTENV_EXPECTED_HASH'

function Throw-Static([string]$Message) {
    throw [System.InvalidOperationException]::new($Message)
}

function ConvertTo-DotenvLiteral([string]$Value) {
    if ($Value -match '[\r\n]') {
        Throw-Static 'La contraseña contiene saltos de línea no admitidos.'
    }

    # Las comillas simples conservan literalmente los caracteres especiales en dotenv.
    if ($Value -notmatch "'") {
        return "'$Value'"
    }

    # Las dobles comillas se usan solo cuando dotenv no transformará \n o \r.
    if (($Value -notmatch '"') -and ($Value -notmatch '\\[nr]')) {
        return '"' + $Value + '"'
    }

    # Las comillas invertidas son aceptadas por dotenv y no transforman \n/\r.
    if ($Value -notmatch '`') {
        return '`' + $Value + '`'
    }

    # Fallback sin comillas, solo para valores que dotenv puede leer sin ambigüedad.
    if (($Value -match '#') -or ($Value -match '^\s') -or ($Value -match '\s$') -or ($Value[0] -in @("'", '"', '`'))) {
        Throw-Static 'La contraseña no puede representarse de forma segura en dotenv.'
    }
    return $Value
}

function Get-Sha256Hex([string]$Value) {
    $sha = [System.Security.Cryptography.SHA256]::Create()
    try {
        $bytes = $sha.ComputeHash([Text.Encoding]::UTF8.GetBytes($Value))
        return ([BitConverter]::ToString($bytes) -replace '-', '').ToLowerInvariant()
    }
    finally {
        $sha.Dispose()
    }
}

try {
    if (-not (Test-Path -LiteralPath $backend -PathType Container)) {
        Throw-Static 'No se encontró Backend dentro de R5.'
    }
    if (Test-Path -LiteralPath $envFile) {
        Throw-Static 'Backend/.env ya existe; el script no lo sobrescribe.'
    }
    if (-not (Test-Path -LiteralPath $exampleFile -PathType Leaf) -or -not (Test-Path -LiteralPath $envTsFile -PathType Leaf)) {
        Throw-Static 'Faltan .env.example o src/config/env.ts.'
    }
    if (-not (Test-Path -LiteralPath $gitIgnoreFile -PathType Leaf)) {
        Throw-Static 'No se encontró Backend/.gitignore.'
    }

    $exampleText = [IO.File]::ReadAllText($exampleFile)
    $envTsText = [IO.File]::ReadAllText($envTsFile)
    $requiredKeys = @(
        'PORT', 'CLIENT_ORIGIN', 'DB_HOST', 'DB_PORT', 'DB_USER', 'DB_PASSWORD', 'DB_NAME',
        'JWT_SECRET', 'COOKIE_SECURE', 'FRONTEND_URL', 'BACKEND_URL',
        'GOOGLE_CLIENT_ID', 'GOOGLE_CLIENT_SECRET', 'GITHUB_CLIENT_ID', 'GITHUB_CLIENT_SECRET',
        'DISCORD_CLIENT_ID', 'DISCORD_CLIENT_SECRET', 'FACEBOOK_CLIENT_ID', 'FACEBOOK_CLIENT_SECRET',
        'FACEBOOK_GRAPH_VERSION'
    )
    foreach ($key in $requiredKeys) {
        if ($envTsText -notmatch [regex]::Escape("process.env.$key")) {
            Throw-Static "env.ts no declara la variable requerida: $key."
        }
        if ($exampleText -notmatch "(?m)^\s*$([regex]::Escape($key))=") {
            Throw-Static ".env.example no declara la variable requerida: $key."
        }
    }
    if ([IO.File]::ReadAllText($gitIgnoreFile) -notmatch '(?m)^\s*\.env\s*$') {
        Throw-Static 'Backend/.gitignore no excluye .env exactamente.'
    }

    $stage = 'password-input'
    $securePassword = Read-Host -Prompt 'Introducí localmente la contraseña de r5_app (no se mostrará)' -AsSecureString
    $passwordPtr = [IntPtr]::Zero
    try {
        $passwordPtr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($securePassword)
        $plainPassword = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($passwordPtr)
    }
    finally {
        if ($passwordPtr -ne [IntPtr]::Zero) {
            [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($passwordPtr)
        }
    }
    if ([string]::IsNullOrEmpty($plainPassword)) {
        Throw-Static 'No se recibió una contraseña.'
    }
    $dotenvPassword = ConvertTo-DotenvLiteral $plainPassword

    $stage = 'jwt-generation'
    $jwtBytes = New-Object byte[] 48
    $rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
    try {
        $rng.GetBytes($jwtBytes)
    }
    finally {
        $rng.Dispose()
    }
    $jwtSecret = [Convert]::ToBase64String($jwtBytes).TrimEnd('=').Replace('+', '-').Replace('/', '_')

    $stage = 'write-env'
    $envText = @(
        'PORT=4102',
        'CLIENT_ORIGIN=http://localhost:5212',
        'DB_HOST=127.0.0.1',
        'DB_PORT=3308',
        'DB_USER=r5_app',
        "DB_PASSWORD=$dotenvPassword",
        'DB_NAME=sistema_usuarios_r5',
        "JWT_SECRET='$jwtSecret'",
        'COOKIE_SECURE=false',
        'FRONTEND_URL=http://localhost:5212',
        'BACKEND_URL=http://localhost:4001',
        '',
        '# OAuth R5',
        'GOOGLE_CLIENT_ID=',
        'GOOGLE_CLIENT_SECRET=',
        'GITHUB_CLIENT_ID=',
        'GITHUB_CLIENT_SECRET=',
        'DISCORD_CLIENT_ID=',
        'DISCORD_CLIENT_SECRET=',
        'FACEBOOK_CLIENT_ID=',
        'FACEBOOK_CLIENT_SECRET=',
        'FACEBOOK_GRAPH_VERSION=v24.0'
    ) -join [Environment]::NewLine
    if ($envText -match '(?i)aiven|xampp|sistemadeusuarios|defaultdb') {
        Throw-Static 'La configuración generada contiene una referencia prohibida.'
    }
    [IO.File]::WriteAllText($envFile, $envText, [Text.UTF8Encoding]::new($false))

    $stage = 'acl-protection'
    $currentSid = ([Security.Principal.WindowsIdentity]::GetCurrent()).User.Value
    & icacls.exe $envFile /inheritance:r | Out-Null
    if ($LASTEXITCODE -ne 0) { Throw-Static 'No se pudo quitar la herencia NTFS de .env.' }
    & icacls.exe $envFile /grant:r "*${currentSid}:F" '*S-1-5-18:F' '*S-1-5-32-544:F' | Out-Null
    if ($LASTEXITCODE -ne 0) { Throw-Static 'No se pudieron aplicar los permisos NTFS de .env.' }

    $acl = Get-Acl -LiteralPath $envFile
    if (-not $acl.AreAccessRulesProtected) {
        Throw-Static 'La ACL de .env todavía permite herencia.'
    }
    $allowedSids = @($currentSid, 'S-1-5-18', 'S-1-5-32-544')
    $seenSids = @{}
    foreach ($rule in $acl.Access) {
        try {
            $ruleSid = $rule.IdentityReference.Translate([Security.Principal.SecurityIdentifier]).Value
        }
        catch {
            Throw-Static 'La ACL de .env contiene una identidad no resoluble.'
        }
        if ($ruleSid -notin $allowedSids) {
            Throw-Static 'La ACL de .env contiene un acceso no autorizado.'
        }
        if (($rule.AccessControlType -ne 'Allow') -or (($rule.FileSystemRights -band [Security.AccessControl.FileSystemRights]::FullControl) -ne [Security.AccessControl.FileSystemRights]::FullControl)) {
            Throw-Static 'La ACL de .env no concede FullControl de forma esperada.'
        }
        $seenSids[$ruleSid] = $true
    }
    foreach ($sid in $allowedSids) {
        if (-not $seenSids.ContainsKey($sid)) {
            Throw-Static 'La ACL de .env no contiene todos los administradores necesarios.'
        }
    }

    $stage = 'dotenv-verification'
    $expectedHash = Get-Sha256Hex $plainPassword
    Set-Item -Path "Env:$hashEnvName" -Value $expectedHash
    $dotenvCheck = @'
import fs from 'node:fs';
import crypto from 'node:crypto';
import dotenv from 'dotenv';
const parsed = dotenv.parse(fs.readFileSync('.env', 'utf8'));
const required = ['PORT','CLIENT_ORIGIN','DB_HOST','DB_PORT','DB_USER','DB_PASSWORD','DB_NAME','JWT_SECRET','COOKIE_SECURE','FRONTEND_URL','BACKEND_URL','GOOGLE_CLIENT_ID','GOOGLE_CLIENT_SECRET','GITHUB_CLIENT_ID','GITHUB_CLIENT_SECRET','DISCORD_CLIENT_ID','DISCORD_CLIENT_SECRET','FACEBOOK_CLIENT_ID','FACEBOOK_CLIENT_SECRET','FACEBOOK_GRAPH_VERSION'];
if (required.some((key) => !(key in parsed))) process.exit(2);
if (crypto.createHash('sha256').update(parsed.DB_PASSWORD, 'utf8').digest('hex') !== process.env.R5_DOTENV_EXPECTED_HASH) process.exit(3);
if (parsed.DB_HOST !== '127.0.0.1' || parsed.DB_PORT !== '3307' || parsed.DB_USER !== 'r5_app' || parsed.DB_NAME !== 'sistema_usuarios_r5') process.exit(4);
console.log('R5_DOTENV_PARSER_OK');
'@
    Push-Location $backend
    try {
        $dotenvOutput = & node --input-type=module -e $dotenvCheck 2>$null
        $dotenvExit = $LASTEXITCODE
    }
    finally { Pop-Location }
    if ($dotenvExit -ne 0 -or ($dotenvOutput -notcontains 'R5_DOTENV_PARSER_OK')) {
        Throw-Static 'dotenv no recuperó la configuración esperada.'
    }

    $stage = 'mysql-readonly-verification'
    $mysqlCheck = @'
import fs from 'node:fs';
import dotenv from 'dotenv';
import mysql from 'mysql2/promise';
const cfg = dotenv.parse(fs.readFileSync('.env', 'utf8'));
let pool;
try {
  pool = mysql.createPool({host: cfg.DB_HOST, port: Number(cfg.DB_PORT), user: cfg.DB_USER, password: cfg.DB_PASSWORD, database: cfg.DB_NAME, waitForConnections: true, connectionLimit: 1, queueLimit: 0});
  const [meta] = await pool.query('SELECT CURRENT_USER() AS account_name, @@port AS mysql_port, DATABASE() AS db_name');
  if (!meta.length || Number(meta[0].mysql_port) !== 3308 || meta[0].db_name !== 'sistema_usuarios_r5' || !String(meta[0].account_name).startsWith('r5_app@')) process.exit(2);
  const [tables] = await pool.query("SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_SCHEMA = 'sistema_usuarios_r5' AND TABLE_NAME IN ('users','oauth_accounts')");
  const names = new Set(tables.map((row) => row.TABLE_NAME));
  if (!names.has('users') || !names.has('oauth_accounts')) process.exit(3);
  const [counts] = await pool.query("SELECT 'users' AS table_name, COUNT(*) AS row_count FROM sistema_usuarios_r5.users UNION ALL SELECT 'oauth_accounts', COUNT(*) FROM sistema_usuarios_r5.oauth_accounts");
  const countByName = Object.fromEntries(counts.map((row) => [row.table_name, Number(row.row_count)]));
  if (!('users' in countByName) || !('oauth_accounts' in countByName)) process.exit(4);
  console.log(countByName.users === 0 && countByName.oauth_accounts === 0 ? 'R5_MYSQL_READONLY_OK_EMPTY' : 'R5_MYSQL_READONLY_OK_NONEMPTY');
} catch { process.exit(10); }
finally { if (pool) await pool.end(); }
'@
    Push-Location $backend
    try {
        $mysqlOutput = & node --input-type=module -e $mysqlCheck 2>$null
        $mysqlExit = $LASTEXITCODE
    }
    finally { Pop-Location }
    if ($mysqlExit -ne 0 -or (($mysqlOutput -notcontains 'R5_MYSQL_READONLY_OK_EMPTY') -and ($mysqlOutput -notcontains 'R5_MYSQL_READONLY_OK_NONEMPTY'))) {
        Throw-Static 'La conexión MySQL o las consultas de lectura no se verificaron.'
    }

    Write-Output 'R5_ENV_CREATED'
    Write-Output 'R5_ENV_ACL_PROTECTED'
    Write-Output 'R5_DOTENV_PARSER_OK'
    $mysqlOutput | Where-Object { $_ -match '^R5_MYSQL_READONLY_OK_(EMPTY|NONEMPTY)$' }
}
catch {
    # No se elimina .env automáticamente si una verificación falla.
    $present = Test-Path -LiteralPath $envFile
    Write-Output "R5_CONFIG_FAILED_STAGE:$stage"
    Write-Output "R5_ENV_FILE_PRESENT:$present"
    exit 1
}
finally {
    Remove-Item Env:$hashEnvName -ErrorAction SilentlyContinue
    $plainPassword = $null
    $dotenvPassword = $null
    $expectedHash = $null
    if ($securePassword) { $securePassword.Dispose(); $securePassword = $null }
}
