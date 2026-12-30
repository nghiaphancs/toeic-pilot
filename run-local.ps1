param(
    [Parameter(Mandatory = $true)]
    [ValidateSet("ai-api", "ai-worker", "web", "api-gateway", "identity-service", "learning-service", "assessment-service")]
    [string]$Service
)

$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$envFile = Join-Path $root ".env"

if (Test-Path $envFile) {
    Get-Content $envFile | ForEach-Object {
        $line = $_.Trim()
        if ($line -and -not $line.StartsWith("#") -and $line.Contains("=")) {
            $idx = $line.IndexOf("=")
            $key = $line.Substring(0, $idx).Trim()
            $val = $line.Substring($idx + 1).Trim().Trim('"')
            [Environment]::SetEnvironmentVariable($key, $val, "Process")
        }
    }
}

$env:JAVA_TOOL_OPTIONS = "-Xmx384m -Xms128m"

switch ($Service) {
    "ai-api" {
        Set-Location (Join-Path $root "ai\ai-service")
        & ".\.venv\Scripts\uvicorn.exe" app.main:app --host 0.0.0.0 --port 8084 --reload
    }
    "ai-worker" {
        Set-Location (Join-Path $root "ai\ai-service")
        & ".\.venv\Scripts\python.exe" -m app.workers.worker
    }
    "web" {
        Set-Location (Join-Path $root "frontend\web")
        npm run dev
    }
    default {
        Set-Location (Join-Path $root "backend\$Service")
        $mvnCmd = Get-Command mvn -ErrorAction SilentlyContinue
        if ($mvnCmd) {
            & $mvnCmd.Source spring-boot:run
        } else {
            $bundledMvn = Get-ChildItem "C:\Program Files\JetBrains" -Recurse -Filter "mvn.cmd" -ErrorAction SilentlyContinue | Select-Object -First 1 -ExpandProperty FullName
            if (-not $bundledMvn) { throw "Maven (mvn) not found in PATH or JetBrains installations." }
            & $bundledMvn spring-boot:run
        }
    }
}
