<h1 align="center">fezcurico</h1>

<p align="center">
  Ten animated mouse pointer packs and four icon sets for Windows.<br>
  All 17 pointers in every pack, sharp up to 4K, and each one moves.
</p>

<p align="center">
  <img src="docs/banner.webp" width="880" alt="The arrows of all ten packs, animated: Shard, Pinwheel, Koi, Dewdrop, Mochi, Liftoff, Runestone, Clockwork, Aurora and Arcade">
</p>

<p align="center">
  <a href="#pointers">Pointers</a> &nbsp;&middot;&nbsp;
  <a href="#icons">Icons</a> &nbsp;&middot;&nbsp;
  <a href="#install">Install</a> &nbsp;&middot;&nbsp;
  <a href="#uninstall">Uninstall</a> &nbsp;&middot;&nbsp;
  <a href="#every-pointer">Every pointer</a> &nbsp;&middot;&nbsp;
  <a href="#build">Build</a>
</p>

## Pointers

### Shard

A cut-crystal spike. Color and light travel across its faces, and a turning gem shows when Windows is busy.

<img src="docs/shard.webp" width="880" alt="All 17 Shard pointers, animated, on light and dark backgrounds">

### Pinwheel

Folded paper in bright flat colors. The arrow is a paper plane and busy is a spinning pinwheel.

<img src="docs/pinwheel.webp" width="880" alt="All 17 Pinwheel pointers, animated, on light and dark backgrounds">

### Koi

The arrow is a koi that swims in place. A lotus opens on links, and two koi circle while you wait.

<img src="docs/koi.webp" width="880" alt="All 17 Koi pointers, animated, on light and dark backgrounds">

### Dewdrop

A glass drop filled with warm liquid that sloshes and bubbles. It fills and empties when busy.

<img src="docs/dewdrop.webp" width="880" alt="All 17 Dewdrop pointers, animated, on light and dark backgrounds">

### Mochi

A calico cat shaped like an arrow. It blinks and swings its tail, naps while Windows is busy, and offers a paw on links.

<img src="docs/mochi.webp" width="880" alt="All 17 Mochi pointers, animated, on light and dark backgrounds">

### Liftoff

A little rocket with a flickering flame. A moon circles a ringed planet when busy, and links get an astronaut glove.

<img src="docs/liftoff.webp" width="880" alt="All 17 Liftoff pointers, animated, on light and dark backgrounds">

### Runestone

Chipped slate carved with runes that heat up and cool down in turn. Busy is a stone circle lighting one stone after another.

<img src="docs/runestone.webp" width="880" alt="All 17 Runestone pointers, animated, on light and dark backgrounds">

### Clockwork

Green enamel with a window onto turning copper gears, and small moving parts on the other pointers.

<img src="docs/clockwork.webp" width="880" alt="All 17 Clockwork pointers, animated, on light and dark backgrounds">

### Aurora

The simplest one: a clean modern arrow with northern lights drifting inside.

<img src="docs/aurora.webp" width="880" alt="All 17 Aurora pointers, animated, on light and dark backgrounds">

### Arcade

Chunky pixels with color bars rolling through them, and an hourglass whose sand runs grain by grain.

<img src="docs/arcade.webp" width="880" alt="All 17 Arcade pointers, animated, on light and dark backgrounds">

Every shape has a light and a dark outline, so it shows up on any background.

## Icons

Four of the packs have an icon set to match. Windows doesn't animate icons, so these are still pictures.

### Pinwheel icons

Folded paper in flat colors. Each folder has its own color, so you can find it without reading.

<img src="docs/icons-pinwheel.webp" width="880" alt="The 12 Pinwheel icons: folder, documents, downloads, pictures, music, videos, This PC, drive, empty and full Recycle Bin, network and user files">

### Dewdrop icons

Glass filled with liquid. The Recycle Bin is nearly dry when empty and fizzing over when full.

<img src="docs/icons-dewdrop.webp" width="880" alt="The 12 Dewdrop icons: folder, documents, downloads, pictures, music, videos, This PC, drive, empty and full Recycle Bin, network and user files">

### Koi icons

Red lacquer, white porcelain and water. A koi swims on the screen, and a lotus opens when the bin is full.

<img src="docs/icons-koi.webp" width="880" alt="The 12 Koi icons: folder, documents, downloads, pictures, music, videos, This PC, drive, empty and full Recycle Bin, network and user files">

### Shard icons

Cut crystal with facets that shift from cyan to violet and pink.

<img src="docs/icons-shard.webp" width="880" alt="The 12 Shard icons: folder, documents, downloads, pictures, music, videos, This PC, drive, empty and full Recycle Bin, network and user files">

### Files

Use them anywhere, with or without the installer. Every icon comes in three formats:

| Format | Where | Sizes |
|:--|:--|:--|
| ICO | `icons/<Set>/ico` | 16, 20, 24, 32, 40, 48, 64, 96, 128 and 256 pixels in one file |
| PNG | `icons/<Set>/png/<size>` | 32, 64, 128, 256 and 512 pixels, transparent |
| SVG | `icons/<Set>/svg` | Any size |

## Install

You need Windows 10 or 11. [Download the ZIP](https://github.com/fezcode/fezcurico/archive/refs/heads/main.zip) and extract it first. It's large, because every pointer is stored at seven sizes.

### Install pointers

Double-click **install-pointers.cmd** and choose a pack. Or from a terminal:

```powershell
.\install-pointers.cmd -Pack Koi
```

`-Pack` takes the name of any pack. Use `-NoSwitch` to add the packs without changing your current pointers.

The script copies the pointers to `%LOCALAPPDATA%\fezcurico`, adds all ten packs to Mouse Properties and saves the pointers you use now. It only changes your own user account and needs no admin rights.

**To switch packs later**, run it again, or go to **Settings > Bluetooth & devices > Mouse > Additional mouse settings > Pointers**.

**To try them first**, open `docs/preview.html` from the extracted folder in a browser. Your mouse becomes whichever pointer you hover over.

### Install icons

Double-click **install-icons.cmd** and choose a set. Or from a terminal:

```powershell
.\install-icons.cmd -Set Koi
```

This changes This PC, Network, your user folder, the Recycle Bin, your fixed drives, and Documents, Downloads, Pictures, Music and Videos. It saves the icons you have now, only changes your own user account and needs no admin rights.

**Plain folders are optional.** Windows only lets their picture be changed for the whole PC, so the script asks first and Windows asks for admin approval. From a terminal, add `-AllFolders`.

**To change a single folder yourself**, right-click it, then **Properties > Customize > Change Icon** and pick a file from `icons/<Set>/ico`.

If an icon still looks the old way, sign out and back in. Desktop icons for This PC, Network and your user folder only show if they're turned on in **Settings > Personalization > Themes > Desktop icon settings**.

## Uninstall

Double-click **uninstall-pointers.cmd** or **uninstall-icons.cmd**. What you had before comes back. Anything you've changed yourself since then stays.

## Every pointer

| | Shard | Pinwheel | Koi | Dewdrop | Mochi |
|:--|:-:|:-:|:-:|:-:|:-:|
| Normal select | <img src="docs/pointers/shard-arrow.webp" width="48" height="48" alt="Shard: Normal select"> | <img src="docs/pointers/pinwheel-arrow.webp" width="48" height="48" alt="Pinwheel: Normal select"> | <img src="docs/pointers/koi-arrow.webp" width="48" height="48" alt="Koi: Normal select"> | <img src="docs/pointers/dewdrop-arrow.webp" width="48" height="48" alt="Dewdrop: Normal select"> | <img src="docs/pointers/mochi-arrow.webp" width="48" height="48" alt="Mochi: Normal select"> |
| Help select | <img src="docs/pointers/shard-help.webp" width="48" height="48" alt="Shard: Help select"> | <img src="docs/pointers/pinwheel-help.webp" width="48" height="48" alt="Pinwheel: Help select"> | <img src="docs/pointers/koi-help.webp" width="48" height="48" alt="Koi: Help select"> | <img src="docs/pointers/dewdrop-help.webp" width="48" height="48" alt="Dewdrop: Help select"> | <img src="docs/pointers/mochi-help.webp" width="48" height="48" alt="Mochi: Help select"> |
| Working in background | <img src="docs/pointers/shard-working.webp" width="48" height="48" alt="Shard: Working in background"> | <img src="docs/pointers/pinwheel-working.webp" width="48" height="48" alt="Pinwheel: Working in background"> | <img src="docs/pointers/koi-working.webp" width="48" height="48" alt="Koi: Working in background"> | <img src="docs/pointers/dewdrop-working.webp" width="48" height="48" alt="Dewdrop: Working in background"> | <img src="docs/pointers/mochi-working.webp" width="48" height="48" alt="Mochi: Working in background"> |
| Busy | <img src="docs/pointers/shard-busy.webp" width="48" height="48" alt="Shard: Busy"> | <img src="docs/pointers/pinwheel-busy.webp" width="48" height="48" alt="Pinwheel: Busy"> | <img src="docs/pointers/koi-busy.webp" width="48" height="48" alt="Koi: Busy"> | <img src="docs/pointers/dewdrop-busy.webp" width="48" height="48" alt="Dewdrop: Busy"> | <img src="docs/pointers/mochi-busy.webp" width="48" height="48" alt="Mochi: Busy"> |
| Precision select | <img src="docs/pointers/shard-precision.webp" width="48" height="48" alt="Shard: Precision select"> | <img src="docs/pointers/pinwheel-precision.webp" width="48" height="48" alt="Pinwheel: Precision select"> | <img src="docs/pointers/koi-precision.webp" width="48" height="48" alt="Koi: Precision select"> | <img src="docs/pointers/dewdrop-precision.webp" width="48" height="48" alt="Dewdrop: Precision select"> | <img src="docs/pointers/mochi-precision.webp" width="48" height="48" alt="Mochi: Precision select"> |
| Text select | <img src="docs/pointers/shard-text.webp" width="48" height="48" alt="Shard: Text select"> | <img src="docs/pointers/pinwheel-text.webp" width="48" height="48" alt="Pinwheel: Text select"> | <img src="docs/pointers/koi-text.webp" width="48" height="48" alt="Koi: Text select"> | <img src="docs/pointers/dewdrop-text.webp" width="48" height="48" alt="Dewdrop: Text select"> | <img src="docs/pointers/mochi-text.webp" width="48" height="48" alt="Mochi: Text select"> |
| Handwriting | <img src="docs/pointers/shard-handwriting.webp" width="48" height="48" alt="Shard: Handwriting"> | <img src="docs/pointers/pinwheel-handwriting.webp" width="48" height="48" alt="Pinwheel: Handwriting"> | <img src="docs/pointers/koi-handwriting.webp" width="48" height="48" alt="Koi: Handwriting"> | <img src="docs/pointers/dewdrop-handwriting.webp" width="48" height="48" alt="Dewdrop: Handwriting"> | <img src="docs/pointers/mochi-handwriting.webp" width="48" height="48" alt="Mochi: Handwriting"> |
| Unavailable | <img src="docs/pointers/shard-unavailable.webp" width="48" height="48" alt="Shard: Unavailable"> | <img src="docs/pointers/pinwheel-unavailable.webp" width="48" height="48" alt="Pinwheel: Unavailable"> | <img src="docs/pointers/koi-unavailable.webp" width="48" height="48" alt="Koi: Unavailable"> | <img src="docs/pointers/dewdrop-unavailable.webp" width="48" height="48" alt="Dewdrop: Unavailable"> | <img src="docs/pointers/mochi-unavailable.webp" width="48" height="48" alt="Mochi: Unavailable"> |
| Vertical resize | <img src="docs/pointers/shard-resize-vertical.webp" width="48" height="48" alt="Shard: Vertical resize"> | <img src="docs/pointers/pinwheel-resize-vertical.webp" width="48" height="48" alt="Pinwheel: Vertical resize"> | <img src="docs/pointers/koi-resize-vertical.webp" width="48" height="48" alt="Koi: Vertical resize"> | <img src="docs/pointers/dewdrop-resize-vertical.webp" width="48" height="48" alt="Dewdrop: Vertical resize"> | <img src="docs/pointers/mochi-resize-vertical.webp" width="48" height="48" alt="Mochi: Vertical resize"> |
| Horizontal resize | <img src="docs/pointers/shard-resize-horizontal.webp" width="48" height="48" alt="Shard: Horizontal resize"> | <img src="docs/pointers/pinwheel-resize-horizontal.webp" width="48" height="48" alt="Pinwheel: Horizontal resize"> | <img src="docs/pointers/koi-resize-horizontal.webp" width="48" height="48" alt="Koi: Horizontal resize"> | <img src="docs/pointers/dewdrop-resize-horizontal.webp" width="48" height="48" alt="Dewdrop: Horizontal resize"> | <img src="docs/pointers/mochi-resize-horizontal.webp" width="48" height="48" alt="Mochi: Horizontal resize"> |
| Diagonal resize 1 | <img src="docs/pointers/shard-resize-diagonal-1.webp" width="48" height="48" alt="Shard: Diagonal resize 1"> | <img src="docs/pointers/pinwheel-resize-diagonal-1.webp" width="48" height="48" alt="Pinwheel: Diagonal resize 1"> | <img src="docs/pointers/koi-resize-diagonal-1.webp" width="48" height="48" alt="Koi: Diagonal resize 1"> | <img src="docs/pointers/dewdrop-resize-diagonal-1.webp" width="48" height="48" alt="Dewdrop: Diagonal resize 1"> | <img src="docs/pointers/mochi-resize-diagonal-1.webp" width="48" height="48" alt="Mochi: Diagonal resize 1"> |
| Diagonal resize 2 | <img src="docs/pointers/shard-resize-diagonal-2.webp" width="48" height="48" alt="Shard: Diagonal resize 2"> | <img src="docs/pointers/pinwheel-resize-diagonal-2.webp" width="48" height="48" alt="Pinwheel: Diagonal resize 2"> | <img src="docs/pointers/koi-resize-diagonal-2.webp" width="48" height="48" alt="Koi: Diagonal resize 2"> | <img src="docs/pointers/dewdrop-resize-diagonal-2.webp" width="48" height="48" alt="Dewdrop: Diagonal resize 2"> | <img src="docs/pointers/mochi-resize-diagonal-2.webp" width="48" height="48" alt="Mochi: Diagonal resize 2"> |
| Move | <img src="docs/pointers/shard-move.webp" width="48" height="48" alt="Shard: Move"> | <img src="docs/pointers/pinwheel-move.webp" width="48" height="48" alt="Pinwheel: Move"> | <img src="docs/pointers/koi-move.webp" width="48" height="48" alt="Koi: Move"> | <img src="docs/pointers/dewdrop-move.webp" width="48" height="48" alt="Dewdrop: Move"> | <img src="docs/pointers/mochi-move.webp" width="48" height="48" alt="Mochi: Move"> |
| Alternate select | <img src="docs/pointers/shard-alternate.webp" width="48" height="48" alt="Shard: Alternate select"> | <img src="docs/pointers/pinwheel-alternate.webp" width="48" height="48" alt="Pinwheel: Alternate select"> | <img src="docs/pointers/koi-alternate.webp" width="48" height="48" alt="Koi: Alternate select"> | <img src="docs/pointers/dewdrop-alternate.webp" width="48" height="48" alt="Dewdrop: Alternate select"> | <img src="docs/pointers/mochi-alternate.webp" width="48" height="48" alt="Mochi: Alternate select"> |
| Link select | <img src="docs/pointers/shard-link.webp" width="48" height="48" alt="Shard: Link select"> | <img src="docs/pointers/pinwheel-link.webp" width="48" height="48" alt="Pinwheel: Link select"> | <img src="docs/pointers/koi-link.webp" width="48" height="48" alt="Koi: Link select"> | <img src="docs/pointers/dewdrop-link.webp" width="48" height="48" alt="Dewdrop: Link select"> | <img src="docs/pointers/mochi-link.webp" width="48" height="48" alt="Mochi: Link select"> |
| Location select | <img src="docs/pointers/shard-location.webp" width="48" height="48" alt="Shard: Location select"> | <img src="docs/pointers/pinwheel-location.webp" width="48" height="48" alt="Pinwheel: Location select"> | <img src="docs/pointers/koi-location.webp" width="48" height="48" alt="Koi: Location select"> | <img src="docs/pointers/dewdrop-location.webp" width="48" height="48" alt="Dewdrop: Location select"> | <img src="docs/pointers/mochi-location.webp" width="48" height="48" alt="Mochi: Location select"> |
| Person select | <img src="docs/pointers/shard-person.webp" width="48" height="48" alt="Shard: Person select"> | <img src="docs/pointers/pinwheel-person.webp" width="48" height="48" alt="Pinwheel: Person select"> | <img src="docs/pointers/koi-person.webp" width="48" height="48" alt="Koi: Person select"> | <img src="docs/pointers/dewdrop-person.webp" width="48" height="48" alt="Dewdrop: Person select"> | <img src="docs/pointers/mochi-person.webp" width="48" height="48" alt="Mochi: Person select"> |

| | Liftoff | Runestone | Clockwork | Aurora | Arcade |
|:--|:-:|:-:|:-:|:-:|:-:|
| Normal select | <img src="docs/pointers/liftoff-arrow.webp" width="48" height="48" alt="Liftoff: Normal select"> | <img src="docs/pointers/runestone-arrow.webp" width="48" height="48" alt="Runestone: Normal select"> | <img src="docs/pointers/clockwork-arrow.webp" width="48" height="48" alt="Clockwork: Normal select"> | <img src="docs/pointers/aurora-arrow.webp" width="48" height="48" alt="Aurora: Normal select"> | <img src="docs/pointers/arcade-arrow.webp" width="48" height="48" alt="Arcade: Normal select"> |
| Help select | <img src="docs/pointers/liftoff-help.webp" width="48" height="48" alt="Liftoff: Help select"> | <img src="docs/pointers/runestone-help.webp" width="48" height="48" alt="Runestone: Help select"> | <img src="docs/pointers/clockwork-help.webp" width="48" height="48" alt="Clockwork: Help select"> | <img src="docs/pointers/aurora-help.webp" width="48" height="48" alt="Aurora: Help select"> | <img src="docs/pointers/arcade-help.webp" width="48" height="48" alt="Arcade: Help select"> |
| Working in background | <img src="docs/pointers/liftoff-working.webp" width="48" height="48" alt="Liftoff: Working in background"> | <img src="docs/pointers/runestone-working.webp" width="48" height="48" alt="Runestone: Working in background"> | <img src="docs/pointers/clockwork-working.webp" width="48" height="48" alt="Clockwork: Working in background"> | <img src="docs/pointers/aurora-working.webp" width="48" height="48" alt="Aurora: Working in background"> | <img src="docs/pointers/arcade-working.webp" width="48" height="48" alt="Arcade: Working in background"> |
| Busy | <img src="docs/pointers/liftoff-busy.webp" width="48" height="48" alt="Liftoff: Busy"> | <img src="docs/pointers/runestone-busy.webp" width="48" height="48" alt="Runestone: Busy"> | <img src="docs/pointers/clockwork-busy.webp" width="48" height="48" alt="Clockwork: Busy"> | <img src="docs/pointers/aurora-busy.webp" width="48" height="48" alt="Aurora: Busy"> | <img src="docs/pointers/arcade-busy.webp" width="48" height="48" alt="Arcade: Busy"> |
| Precision select | <img src="docs/pointers/liftoff-precision.webp" width="48" height="48" alt="Liftoff: Precision select"> | <img src="docs/pointers/runestone-precision.webp" width="48" height="48" alt="Runestone: Precision select"> | <img src="docs/pointers/clockwork-precision.webp" width="48" height="48" alt="Clockwork: Precision select"> | <img src="docs/pointers/aurora-precision.webp" width="48" height="48" alt="Aurora: Precision select"> | <img src="docs/pointers/arcade-precision.webp" width="48" height="48" alt="Arcade: Precision select"> |
| Text select | <img src="docs/pointers/liftoff-text.webp" width="48" height="48" alt="Liftoff: Text select"> | <img src="docs/pointers/runestone-text.webp" width="48" height="48" alt="Runestone: Text select"> | <img src="docs/pointers/clockwork-text.webp" width="48" height="48" alt="Clockwork: Text select"> | <img src="docs/pointers/aurora-text.webp" width="48" height="48" alt="Aurora: Text select"> | <img src="docs/pointers/arcade-text.webp" width="48" height="48" alt="Arcade: Text select"> |
| Handwriting | <img src="docs/pointers/liftoff-handwriting.webp" width="48" height="48" alt="Liftoff: Handwriting"> | <img src="docs/pointers/runestone-handwriting.webp" width="48" height="48" alt="Runestone: Handwriting"> | <img src="docs/pointers/clockwork-handwriting.webp" width="48" height="48" alt="Clockwork: Handwriting"> | <img src="docs/pointers/aurora-handwriting.webp" width="48" height="48" alt="Aurora: Handwriting"> | <img src="docs/pointers/arcade-handwriting.webp" width="48" height="48" alt="Arcade: Handwriting"> |
| Unavailable | <img src="docs/pointers/liftoff-unavailable.webp" width="48" height="48" alt="Liftoff: Unavailable"> | <img src="docs/pointers/runestone-unavailable.webp" width="48" height="48" alt="Runestone: Unavailable"> | <img src="docs/pointers/clockwork-unavailable.webp" width="48" height="48" alt="Clockwork: Unavailable"> | <img src="docs/pointers/aurora-unavailable.webp" width="48" height="48" alt="Aurora: Unavailable"> | <img src="docs/pointers/arcade-unavailable.webp" width="48" height="48" alt="Arcade: Unavailable"> |
| Vertical resize | <img src="docs/pointers/liftoff-resize-vertical.webp" width="48" height="48" alt="Liftoff: Vertical resize"> | <img src="docs/pointers/runestone-resize-vertical.webp" width="48" height="48" alt="Runestone: Vertical resize"> | <img src="docs/pointers/clockwork-resize-vertical.webp" width="48" height="48" alt="Clockwork: Vertical resize"> | <img src="docs/pointers/aurora-resize-vertical.webp" width="48" height="48" alt="Aurora: Vertical resize"> | <img src="docs/pointers/arcade-resize-vertical.webp" width="48" height="48" alt="Arcade: Vertical resize"> |
| Horizontal resize | <img src="docs/pointers/liftoff-resize-horizontal.webp" width="48" height="48" alt="Liftoff: Horizontal resize"> | <img src="docs/pointers/runestone-resize-horizontal.webp" width="48" height="48" alt="Runestone: Horizontal resize"> | <img src="docs/pointers/clockwork-resize-horizontal.webp" width="48" height="48" alt="Clockwork: Horizontal resize"> | <img src="docs/pointers/aurora-resize-horizontal.webp" width="48" height="48" alt="Aurora: Horizontal resize"> | <img src="docs/pointers/arcade-resize-horizontal.webp" width="48" height="48" alt="Arcade: Horizontal resize"> |
| Diagonal resize 1 | <img src="docs/pointers/liftoff-resize-diagonal-1.webp" width="48" height="48" alt="Liftoff: Diagonal resize 1"> | <img src="docs/pointers/runestone-resize-diagonal-1.webp" width="48" height="48" alt="Runestone: Diagonal resize 1"> | <img src="docs/pointers/clockwork-resize-diagonal-1.webp" width="48" height="48" alt="Clockwork: Diagonal resize 1"> | <img src="docs/pointers/aurora-resize-diagonal-1.webp" width="48" height="48" alt="Aurora: Diagonal resize 1"> | <img src="docs/pointers/arcade-resize-diagonal-1.webp" width="48" height="48" alt="Arcade: Diagonal resize 1"> |
| Diagonal resize 2 | <img src="docs/pointers/liftoff-resize-diagonal-2.webp" width="48" height="48" alt="Liftoff: Diagonal resize 2"> | <img src="docs/pointers/runestone-resize-diagonal-2.webp" width="48" height="48" alt="Runestone: Diagonal resize 2"> | <img src="docs/pointers/clockwork-resize-diagonal-2.webp" width="48" height="48" alt="Clockwork: Diagonal resize 2"> | <img src="docs/pointers/aurora-resize-diagonal-2.webp" width="48" height="48" alt="Aurora: Diagonal resize 2"> | <img src="docs/pointers/arcade-resize-diagonal-2.webp" width="48" height="48" alt="Arcade: Diagonal resize 2"> |
| Move | <img src="docs/pointers/liftoff-move.webp" width="48" height="48" alt="Liftoff: Move"> | <img src="docs/pointers/runestone-move.webp" width="48" height="48" alt="Runestone: Move"> | <img src="docs/pointers/clockwork-move.webp" width="48" height="48" alt="Clockwork: Move"> | <img src="docs/pointers/aurora-move.webp" width="48" height="48" alt="Aurora: Move"> | <img src="docs/pointers/arcade-move.webp" width="48" height="48" alt="Arcade: Move"> |
| Alternate select | <img src="docs/pointers/liftoff-alternate.webp" width="48" height="48" alt="Liftoff: Alternate select"> | <img src="docs/pointers/runestone-alternate.webp" width="48" height="48" alt="Runestone: Alternate select"> | <img src="docs/pointers/clockwork-alternate.webp" width="48" height="48" alt="Clockwork: Alternate select"> | <img src="docs/pointers/aurora-alternate.webp" width="48" height="48" alt="Aurora: Alternate select"> | <img src="docs/pointers/arcade-alternate.webp" width="48" height="48" alt="Arcade: Alternate select"> |
| Link select | <img src="docs/pointers/liftoff-link.webp" width="48" height="48" alt="Liftoff: Link select"> | <img src="docs/pointers/runestone-link.webp" width="48" height="48" alt="Runestone: Link select"> | <img src="docs/pointers/clockwork-link.webp" width="48" height="48" alt="Clockwork: Link select"> | <img src="docs/pointers/aurora-link.webp" width="48" height="48" alt="Aurora: Link select"> | <img src="docs/pointers/arcade-link.webp" width="48" height="48" alt="Arcade: Link select"> |
| Location select | <img src="docs/pointers/liftoff-location.webp" width="48" height="48" alt="Liftoff: Location select"> | <img src="docs/pointers/runestone-location.webp" width="48" height="48" alt="Runestone: Location select"> | <img src="docs/pointers/clockwork-location.webp" width="48" height="48" alt="Clockwork: Location select"> | <img src="docs/pointers/aurora-location.webp" width="48" height="48" alt="Aurora: Location select"> | <img src="docs/pointers/arcade-location.webp" width="48" height="48" alt="Arcade: Location select"> |
| Person select | <img src="docs/pointers/liftoff-person.webp" width="48" height="48" alt="Liftoff: Person select"> | <img src="docs/pointers/runestone-person.webp" width="48" height="48" alt="Runestone: Person select"> | <img src="docs/pointers/clockwork-person.webp" width="48" height="48" alt="Clockwork: Person select"> | <img src="docs/pointers/aurora-person.webp" width="48" height="48" alt="Aurora: Person select"> | <img src="docs/pointers/arcade-person.webp" width="48" height="48" alt="Arcade: Person select"> |

## Sizes

Every pointer file holds the pointer at 32, 40, 48, 56, 64, 96 and 128 pixels, each drawn for that size. That covers display scaling from 100% to 400% at the normal pointer size. If you raise the size in **Settings > Accessibility > Mouse pointer and touch** past 128 pixels, Windows enlarges the largest version and it looks softer.

Some games and apps draw their own pointer, so these won't show there.

## Build

Everything is drawn by code: the pointers in [`src/art.js`](src/art.js) and the icons in [`src/icons.js`](src/icons.js). With Node.js 20 or later:

```powershell
npm install
npm run build                               # everything, a few minutes
node tools/build-pointers.mjs koi           # one pointer pack
node tools/build-pointers.mjs koi arrow     # one pointer
node tools/build-icons.mjs                  # the icons, in all three formats
npm run previews                            # the pictures on this page
npm test
```

The tests have Windows load every pointer and icon at every size, and run the install scripts against temporary registry keys and folders. They don't change your pointers or icons.

## License

[MIT](LICENSE)
