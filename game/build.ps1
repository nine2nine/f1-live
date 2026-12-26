param([string]$Godot = "godot")
$ErrorActionPreference = "Stop"
$project = Join-Path $PSScriptRoot "godot"
Copy-Item -LiteralPath (Join-Path $PSScriptRoot "../models/formula-car.glb") -Destination $project -Force
& $Godot --headless --path $project --import
if ($LASTEXITCODE -ne 0) { throw "Godot asset import failed" }
& $Godot --headless --path $project --script res://race.gd --check-only
if ($LASTEXITCODE -ne 0) { throw "Godot race script failed to compile" }
& $Godot --headless --path $project --export-pack Web (Join-Path $PSScriptRoot "web/race.pck")
if ($LASTEXITCODE -ne 0) { throw "Godot web pack failed" }
