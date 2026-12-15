$ErrorActionPreference = 'Stop'

node (Join-Path $PSScriptRoot 'sync-pages-assets.mjs')
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
