$ErrorActionPreference = 'Stop'
$RepoUrl = 'https://github.com/phantomthedevss-bit/phantom-cyber-defense.git'

Write-Host ''
Write-Host 'PHANTOM CYBER DEFENSE - GITHUB PUBLISHER' -ForegroundColor Green
Write-Host 'Made with love by Phantom / PHΛNTOM_0x404'
Write-Host ''

if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
    Write-Error 'Git is not installed or not on PATH. Install Git for Windows, reopen PowerShell, then run this script again.'
    exit 1
}

if (-not (Test-Path '.git')) {
    git init
    if ($LASTEXITCODE -ne 0) { throw 'git init failed.' }
    git branch -M main
    git remote add origin $RepoUrl
    if ($LASTEXITCODE -ne 0) { throw 'Could not configure the GitHub remote.' }
} else {
    $origin = git remote get-url origin 2>$null
    if ($LASTEXITCODE -ne 0) {
        git remote add origin $RepoUrl
    } elseif ($origin -ne $RepoUrl) {
        throw "This folder is already connected to a different remote: $origin"
    }
    git branch -M main
}

git add --all
if ($LASTEXITCODE -ne 0) { throw 'Could not stage project files.' }
$staged = git diff --cached --quiet
if ($LASTEXITCODE -eq 1) {
    git commit -m 'Build PHANTOM CYBER DEFENSE v1.0'
    if ($LASTEXITCODE -ne 0) { throw 'Commit failed. Configure git user.name and user.email, then retry.' }
} elseif ($LASTEXITCODE -gt 1) {
    throw 'Could not inspect staged changes.'
} else {
    Write-Host 'No new local changes to commit.' -ForegroundColor Yellow
}

git push -u origin main
if ($LASTEXITCODE -ne 0) {
    throw 'Push failed. Complete GitHub sign-in when prompted and confirm the repository is still empty or has a compatible history.'
}
Write-Host ''
Write-Host 'Published successfully:' -ForegroundColor Green
Write-Host 'https://github.com/phantomthedevss-bit/phantom-cyber-defense'
