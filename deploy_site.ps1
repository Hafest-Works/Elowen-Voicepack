<#
.SYNOPSIS
  One-Click GitHub Pages Deploy Script for Hafest-Works/Elowen-Voicepack.
  Grabs the latest Hafest_Site_*.zip from Downloads, extracts it cleanly into
  the local GitHub Pages repo, and runs git add / commit / push.
.EXAMPLE
  .\deploy_site.ps1 -RepoPath "D:\GitHub\Elowen-Voicepack" -Message "Batch 2 site cleanup & sitemap"
#>
param(
    [string]$RepoPath = (Get-Location).Path,
    [string]$DownloadsPath = (Join-Path $env:USERPROFILE "Downloads"),
    [string]$Message = ("Site update " + (Get-Date -Format "yyyy-MM-dd HH:mm")),
    [switch]$SkipZip
)

$ErrorActionPreference = "Stop"

if (-not (Test-Path (Join-Path $RepoPath ".git"))) {
    Write-Error "RepoPath '$RepoPath' does not appear to be a git repository (.git not found). Pass -RepoPath <your-repo-folder>."
    exit 1
}

if (-not $SkipZip) {
    $latestZip = Get-ChildItem -Path $DownloadsPath -Filter "Hafest_Site_*.zip" -File |
        Sort-Object LastWriteTime -Descending |
        Select-Object -First 1

    if (-not $latestZip) {
        Write-Error "No Hafest_Site_*.zip found in $DownloadsPath."
        exit 1
    }

    Write-Host "[1/3] Extracting $($latestZip.Name) -> $RepoPath" -ForegroundColor Cyan
    Expand-Archive -Path $latestZip.FullName -DestinationPath $RepoPath -Force
}

Push-Location $RepoPath
try {
    Write-Host "[2/3] Checking git status..." -ForegroundColor Cyan
    $status = git status --porcelain
    if (-not $status) {
        Write-Host "Nothing to commit; working tree is clean." -ForegroundColor Yellow
        exit 0
    }
    git add -A
    git commit -m $Message
    Write-Host "[3/3] Pushing to origin..." -ForegroundColor Cyan
    git push
    Write-Host "DONE! GitHub Pages will rebuild shortly." -ForegroundColor Green
} finally {
    Pop-Location
}
