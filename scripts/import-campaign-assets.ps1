# Importa enemigos y fondos de campaña (niveles 2-3) al proyecto UMBRA.
$ErrorActionPreference = "Stop"
$game = "c:\Users\Alex\Documents\UMBRA - GAME"
$dl = "c:\Users\Alex\Downloads"

function Ensure-Dir($p) {
  if (-not (Test-Path $p)) { New-Item -ItemType Directory -Force -Path $p | Out-Null }
}

function Import-FlatPack($srcDir, $destId, $nameFilter) {
  $base = Join-Path $game "assets\enemies\$destId"
  $map = @{
    ATTACK = "attack"; IDLE = "idle"; WALK = "walk"; HURT = "hurt"; DIE = "die"; RUN = "run"; JUMP = "jump"
  }
  Get-ChildItem $srcDir -Filter "*.png" | ForEach-Object {
    $u = $_.Name.ToUpper()
    $act = $null
    foreach ($k in $map.Keys) {
      if ($u -match "_$k`_" -or $u -match "__$k`_" -or $u -match "${k}_") { $act = $map[$k]; break }
    }
    if (-not $act) { return }
    $dest = Join-Path $base $act
    Ensure-Dir $dest
    Copy-Item $_.FullName (Join-Path $dest $_.Name) -Force
  }
  Write-Host "  $destId <- $srcDir"
}

function Import-ReaperPack($srcRoot, $destId) {
  $seq = Join-Path $srcRoot "PNG\PNG Sequences"
  $base = Join-Path $game "assets\enemies\$destId"
  $map = @{
    Idle     = @{ folder = "idle";     prefix = "0_Reaper_Man_Idle_" }
    Walking  = @{ folder = "walk";     prefix = "0_Reaper_Man_Walking_" }
    Slashing = @{ folder = "attack";   prefix = "0_Reaper_Man_Slashing_" }
    Hurt     = @{ folder = "hurt";     prefix = "0_Reaper_Man_Hurt_" }
    Dying    = @{ folder = "die";      prefix = "0_Reaper_Man_Dying_" }
  }
  foreach ($pair in $map.GetEnumerator()) {
    $src = Join-Path $seq $pair.Key
    if (-not (Test-Path $src)) { continue }
    $dest = Join-Path $base $pair.Value.folder
    Ensure-Dir $dest
    Get-ChildItem $src -Filter "*.png" | Copy-Item -Destination $dest -Force
  }
  Write-Host "  $destId <- $srcRoot"
}

Write-Host "=== Fondos ==="
Ensure-Dir "$game\assets\levels\level2"
Ensure-Dir "$game\assets\levels\level3"
Copy-Item "$dl\FONDO DEL MAPA\PNG\Battleground1\Bright\Battleground1.png" "$game\assets\levels\level2\catacomb_bg.png" -Force
# Nivel 3 — mapa de plataformas / cripta (MAPA PLATAFORMAS, distinto del bosque)
$platBg = "$dl\MAPA PLATAFORMAS\PNG\Background\1920x1080\Full_bg_1920x1080.png"
if (Test-Path $platBg) {
  Copy-Item $platBg "$game\assets\levels\level3\cripta_bg.png" -Force
  Write-Host "  level3 cripta_bg <- MAPA PLATAFORMAS Full_bg"
} else {
  Copy-Item "$dl\FONDO DEL MAPA\PNG\Battleground4\Bright\Battleground4.png" "$game\assets\levels\level3\cripta_bg.png" -Force
  Write-Host "  level3 cripta_bg <- Battleground4 (fallback)"
}
if (Test-Path "$game\assets\levels\level1\forest_bg.png") { Write-Host "  level1 forest_bg OK" }
else {
  Copy-Item "$dl\FONDO DEL MAPA\PNG\Battleground2\Bright\Battleground2.png" "$game\assets\levels\level1\forest_bg.png" -Force
  Write-Host "  level1 forest_bg copiado"
}

Write-Host "=== Elfos (jefe L2) ==="
Import-FlatPack "$dl\ENEMIGOS NIVEL 2\_PNG\1" "elf1" "Elf_01"
Import-FlatPack "$dl\ENEMIGOS NIVEL 2\_PNG\2" "elf2" "Elf_02"
Import-FlatPack "$dl\ENEMIGOS NIVEL 2\_PNG\3" "elf3" "Elf_03"

Write-Host "=== Guerreras (L2) ==="
Import-FlatPack "$dl\ENAMIGAS_ADICIONALES_TMP\_PNG\1" "warrior1" "Warrior_01"
Import-FlatPack "$dl\ENAMIGAS_ADICIONALES_TMP\_PNG\2" "warrior2" "Warrior_02"
Import-FlatPack "$dl\ENAMIGAS_ADICIONALES_TMP\_PNG\3" "warrior3" "Warrior_03"

Write-Host "=== Trolls (jefe L3) ==="
Import-FlatPack "$dl\ENEMIGOS NIVEL 3\_PNG\1_TROLL" "troll1" "Troll_01"
Import-FlatPack "$dl\ENEMIGOS NIVEL 3\_PNG\2_TROLL" "troll2" "Troll_02"
Import-FlatPack "$dl\ENEMIGOS NIVEL 3\_PNG\3_TROLL" "troll3" "Troll_03"

Write-Host "=== Segadores (L3) ==="
Import-ReaperPack "$dl\ENEMIGOS ADICIONALES\Reaper_Man_1" "grim1"
Import-ReaperPack "$dl\ENEMIGOS ADICIONALES\Reaper_Man_2" "grim2"
Import-ReaperPack "$dl\ENEMIGOS ADICIONALES\Reaper_Man_3" "grim3"

Write-Host "=== Minotauros / Umbra (L4 jefe) — pack Downloads\UMBRA ==="
function Import-MinotaurUmbraPack($num, $destId) {
  $srcRoot = Join-Path $dl "UMBRA\PNG\Minotaur_0$num"
  $seq = Join-Path $srcRoot "PNG Sequences"
  if (-not (Test-Path $seq)) {
    Write-Host "  $destId omitido (falta $seq)"
    return
  }
  $pfx = "Minotaur_0$num"
  $base = Join-Path $game "assets\enemies\$destId"
  $map = @{
    Idle      = @{ folder = "idle";   prefix = "${pfx}_Idle_" }
    Walking   = @{ folder = "walk";   prefix = "${pfx}_Walking_" }
    Attacking = @{ folder = "attack"; prefix = "${pfx}_Attacking_" }
    Hurt      = @{ folder = "hurt";   prefix = "${pfx}_Hurt_" }
    Dying     = @{ folder = "die";    prefix = "${pfx}_Dying_" }
  }
  foreach ($pair in $map.GetEnumerator()) {
    $src = Join-Path $seq $pair.Key
    if (-not (Test-Path $src)) { continue }
    $dest = Join-Path $base $pair.Value.folder
    Ensure-Dir $dest
    Get-ChildItem $src -Filter "*.png" | Copy-Item -Destination $dest -Force
  }
  Write-Host "  $destId <- $srcRoot"
}
Import-MinotaurUmbraPack 1 minotaur1
Import-MinotaurUmbraPack 2 umbra
Import-MinotaurUmbraPack 3 minotaur3

Write-Host "=== Espectros Wraith (L4) ==="
function Import-WraithPack($wraithFolder, $destId, $num) {
  $srcRoot = Join-Path $dl "ENEMIGOS NIVEL 4\PNG\Wraith_$num"
  $base = Join-Path $game "assets\enemies\$destId"
  $prefixNum = "{0:D2}" -f $num
  $map = @{
    Idle     = @{ folder = "idle";     prefix = "Wraith_${prefixNum}_Idle_" }
    Walking  = @{ folder = "walk";     prefix = "Wraith_${prefixNum}_Walking_" }
    Running  = @{ folder = "walk";     prefix = "Wraith_${prefixNum}_Running_" }
    Slashing = @{ folder = "attack";   prefix = "Wraith_${prefixNum}_Slashing_" }
    Attacking = @{ folder = "attack";  prefix = "Wraith_${prefixNum}_Attacking_" }
    Hurt     = @{ folder = "hurt";     prefix = "Wraith_${prefixNum}_Hurt_" }
    Dying    = @{ folder = "die";      prefix = "Wraith_${prefixNum}_Dying_" }
  }
  $seq = Join-Path $srcRoot "PNG Sequences"
  if (-not (Test-Path $seq)) { $seq = Join-Path $srcRoot "PNG\PNG Sequences" }
  $imported = $false
  if (Test-Path $seq) {
    foreach ($pair in $map.GetEnumerator()) {
      $src = Join-Path $seq $pair.Key
      if (-not (Test-Path $src)) { continue }
      $dest = Join-Path $base $pair.Value.folder
      Ensure-Dir $dest
      Get-ChildItem $src -Filter "*.png" | Copy-Item -Destination $dest -Force
      $imported = $true
    }
  }
  if ($imported) {
    Write-Host "  $destId <- $srcRoot (sequences)"
    return
  }
  Write-Host "  $destId <- fallback fairy$num (exporta PNG Sequences desde ENEMIGOS NIVEL 4)"
  $fairy = Join-Path $game "assets\enemies\fairy$num"
  if (-not (Test-Path $fairy)) { return }
  @("idle", "walk", "attack", "hurt", "die") | ForEach-Object {
    $act = $_
    $srcDir = Join-Path $fairy $act
    if (-not (Test-Path $srcDir)) { return }
    $destDir = Join-Path $base $act
    Ensure-Dir $destDir
    Get-ChildItem $srcDir -Filter "*.png" | ForEach-Object {
      $name = $_.Name -replace "Fairy_${prefixNum}__", "Wraith_${prefixNum}_"
      $name = $name -replace "Fairy_", "Wraith_${prefixNum}_"
      Copy-Item $_.FullName (Join-Path $destDir $name) -Force
    }
  }
}
Import-WraithPack "Wraith_01" "wraith1" 1
Import-WraithPack "Wraith_02" "wraith2" 2
Import-WraithPack "Wraith_03" "wraith3" 3

Ensure-Dir "$game\assets\levels\level4"
$throneBg = "$game\assets\levels\level4\throne_bg.png"
if (-not (Test-Path $throneBg)) {
  if (Test-Path "$game\assets\levels\level3\cripta_bg.png") {
    Copy-Item "$game\assets\levels\level3\cripta_bg.png" $throneBg -Force
    Write-Host "  level4 throne_bg <- cripta (tinte rojo en juego)"
  } elseif (Test-Path "$dl\FONDO DEL MAPA\PNG\Battleground5\Bright\Battleground5.png") {
    Copy-Item "$dl\FONDO DEL MAPA\PNG\Battleground5\Bright\Battleground5.png" $throneBg -Force
    Write-Host "  level4 throne_bg <- Battleground5"
  }
}

Write-Host "=== Plataformas (tileset) ==="
$platSrc = "$dl\MAPA PLATAFORMAS\PNG"
$platDest = "$game\assets\levels\shared\platforms"
Ensure-Dir $platDest
if (Test-Path $platSrc) {
  @("tileset.png", "details.png", "stalactites.png", "shinies.png", "objects.png", "spikes.png", "flying_stone.png") | ForEach-Object {
    $f = Join-Path $platSrc $_
    if (Test-Path $f) { Copy-Item $f (Join-Path $platDest $_) -Force; Write-Host "  $_" }
  }
} else {
  Write-Host "  (MAPA PLATAFORMAS/PNG no encontrado - usa assets existentes)"
}

Write-Host "Listo."
